import { newsletterHtml } from './http.ts';

// Shared by newsletter-broadcast (Send Now) and newsletter-scheduler (the clock).

const IST_OFFSET_MS = 330 * 60 * 1000;
const BATCH_SIZE = 100;
const ATTACHMENT_DELAY_MS = 600; // Resend allows about 2 requests a second by default.

type Row = Record<string, any>; // deno-lint-ignore-line no-explicit-any

// ---------------------------------------------------------------------------
// Schedule maths. All times are India time (Asia/Kolkata, UTC+05:30, no daylight saving).
// ---------------------------------------------------------------------------

export function isRecurring(newsletter: Row) {
  return newsletter.cadence === 'weekly' || newsletter.cadence === 'monthly';
}

export function nextOccurrence(newsletter: Row, from: Date): Date | null {
  const match = /^(\d{2}):(\d{2})$/.exec(newsletter.send_time || '');
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const ist = new Date(from.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  const day = ist.getUTCDate();
  const at = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d, hour, minute) - IST_OFFSET_MS);

  if (newsletter.cadence === 'weekly' && Number.isInteger(newsletter.send_weekday)) {
    for (let offset = 0; offset <= 7; offset += 1) {
      const candidate = at(year, month, day + offset);
      const weekday = new Date(Date.UTC(year, month, day + offset)).getUTCDay();
      if (weekday === newsletter.send_weekday && candidate > from) return candidate;
    }
  }

  if (newsletter.cadence === 'monthly' && Number.isInteger(newsletter.send_day)) {
    for (let offset = 0; offset <= 2; offset += 1) {
      const candidate = at(year, month + offset, newsletter.send_day);
      if (candidate > from) return candidate;
    }
  }
  return null;
}

// The scheduler may pick a letter up a few seconds before its slot, so the next date is always
// worked out from the later of "now" and the slot that was just handled. Otherwise a weekly
// letter could be given the same slot again and sent twice.
function afterSlot(newsletter: Row, now: Date): Date {
  const slot = newsletter.scheduled_at ? new Date(newsletter.scheduled_at) : now;
  return slot > now ? slot : now;
}

// ---------------------------------------------------------------------------
// Sending
// ---------------------------------------------------------------------------

export type SendOutcome =
  | { ok: true; recipientCount: number; failed: number; providerBatchId: string | null }
  | { ok: false; reason: 'no_subscribers' | 'attachment' | 'provider'; message: string };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function toBase64(bytes: Uint8Array) {
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

async function postToResend(resendKey: string, path: string, body: unknown) {
  const send = () => fetch(`https://api.resend.com${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let response = await send();
  if (response.status === 429) {
    await sleep(1500);
    response = await send();
  }
  const provider = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, provider };
}

const PLACEHOLDER_DOMAINS = ['example.com', 'example.org', 'example.net'];
const PLACEHOLDER_SUFFIXES = ['.test', '.invalid', '.localhost', '.example'];

function isPlaceholderEmail(email: string) {
  const domain = String(email || '').toLowerCase().split('@')[1] || '';
  return PLACEHOLDER_DOMAINS.includes(domain) || PLACEHOLDER_SUFFIXES.some((suffix) => domain.endsWith(suffix));
}

// deno-lint-ignore no-explicit-any
export async function sendToSubscribers(admin: any, newsletter: Row, resendKey: string, fromEmail: string): Promise<SendOutcome> {
  // Supabase returns at most 1000 rows per request, so the list is read in blocks.
  const allSubscribers: Row[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await admin
      .from('subscribers')
      .select('email, unsubscribe_token')
      .eq('status', 'Active')
      .order('id', { ascending: true })
      .range(from, from + 999);
    if (error) return { ok: false, reason: 'provider', message: `Unable to load subscribers: ${error.message}` };
    allSubscribers.push(...(data || []));
    if (!data || data.length < 1000) break;
  }

  // Placeholder addresses (example.com, .test and similar) can never receive mail, and Resend
  // rejects a whole batch if one recipient is one of them, so they are left out.
  const subscribers = (allSubscribers || []).filter((subscriber: Row) => !isPlaceholderEmail(subscriber.email));
  if (!subscribers.length) return { ok: false, reason: 'no_subscribers', message: 'There are no active subscribers with a real email address.' };

  let attachments: { filename: string; content: string }[] | undefined;
  if (newsletter.attachment_path) {
    const { data: file, error: downloadError } = await admin.storage
      .from('newsletter-files')
      .download(newsletter.attachment_path);
    if (downloadError || !file) {
      return { ok: false, reason: 'attachment', message: 'The uploaded letter file could not be read.' };
    }
    attachments = [{
      filename: newsletter.attachment_name || 'letter.pdf',
      content: toBase64(new Uint8Array(await file.arrayBuffer())),
    }];
  }

  const message = (subscriber: Row) => ({
    from: fromEmail,
    to: [subscriber.email],
    subject: newsletter.subject,
    html: newsletterHtml(newsletter, subscriber.email, subscriber.unsubscribe_token),
    ...(attachments ? { attachments } : {}),
  });

  let sent = 0;
  let failed = 0;
  let firstError = '';
  let providerBatchId: string | null = null;

  if (attachments) {
    // Resend's batch call cannot carry attachments, so these go one at a time.
    for (const subscriber of subscribers) {
      const result = await postToResend(resendKey, '/emails', message(subscriber));
      if (result.ok) {
        sent += 1;
        providerBatchId ??= result.provider.id || null;
      } else {
        failed += 1;
        firstError ||= result.provider.message || `Resend returned ${result.status}`;
      }
      await sleep(ATTACHMENT_DELAY_MS);
    }
  } else {
    for (let index = 0; index < subscribers.length; index += BATCH_SIZE) {
      const group = subscribers.slice(index, index + BATCH_SIZE);
      const result = await postToResend(resendKey, '/emails/batch', group.map(message));
      if (result.ok) {
        sent += group.length;
        providerBatchId ??= result.provider.id || result.provider.data?.[0]?.id || null;
      } else {
        failed += group.length;
        firstError ||= result.provider.message || `Resend returned ${result.status}`;
      }
      if (index + BATCH_SIZE < subscribers.length) await sleep(600);
    }
  }

  if (sent === 0) return { ok: false, reason: 'provider', message: firstError || 'Nothing could be sent.' };
  return { ok: true, recipientCount: sent, failed, providerBatchId };
}

// ---------------------------------------------------------------------------
// Recording the result on the newsletter row
// ---------------------------------------------------------------------------

// manual: true is "Send Now". It never moves a schedule forward, so pressing it on a weekly
// letter does not skip the next scheduled send.
export async function recordSendResult(
  // deno-lint-ignore no-explicit-any
  admin: any,
  newsletter: Row,
  outcome: SendOutcome,
  manual: boolean,
  actorEmail: string | null = null,
) {
  const now = new Date();
  const recurring = isRecurring(newsletter);
  const update: Row = { updated_at: now.toISOString() };

  if (outcome.ok) {
    update.sent_at = now.toISOString();
    update.recipient_count = outcome.recipientCount;
    update.provider_batch_id = outcome.providerBatchId;
    update.error_message = outcome.failed
      ? `${outcome.failed} of ${outcome.recipientCount + outcome.failed} messages could not be sent.`
      : null;
    if (recurring) {
      update.status = 'Scheduled';
      if (!manual) update.scheduled_at = nextOccurrence(newsletter, afterSlot(newsletter, now))?.toISOString() ?? newsletter.scheduled_at;
    } else {
      update.status = 'Sent';
    }
  } else if (recurring && !manual && outcome.reason === 'no_subscribers') {
    // Nobody to send to this time. Skip it and keep the series alive.
    update.status = 'Scheduled';
    update.scheduled_at = nextOccurrence(newsletter, afterSlot(newsletter, now))?.toISOString() ?? newsletter.scheduled_at;
    update.error_message = 'Skipped: there were no active subscribers.';
  } else {
    update.status = 'Failed';
    update.error_message = outcome.message;
  }

  const { error } = await admin.from('newsletters').update(update).eq('id', newsletter.id);
  if (error) console.error('Could not record the send result', newsletter.id, error.message);

  // Audit trail. The actor is the person who pressed Dispatch Now, or empty for the clock.
  const { error: auditError } = await admin.from('audit_log').insert({
    actor_email: actorEmail,
    action: outcome.ok ? 'newsletter.sent' : 'newsletter.failed',
    entity: 'newsletter',
    entity_id: newsletter.id,
    detail: outcome.ok
      ? { manual, recipients: outcome.recipientCount, failed: outcome.failed }
      : { manual, reason: outcome.reason, message: outcome.message },
  });
  if (auditError) console.error('Could not write the audit row', newsletter.id, auditError.message);
  return update;
}
