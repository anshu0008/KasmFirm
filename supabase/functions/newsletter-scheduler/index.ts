import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { json } from '../_shared/http.ts';
import { recordSendResult, sendToSubscribers } from '../_shared/newsletter.ts';

// Called by pg_cron every 15 minutes with the x-cron-secret header.
// It sends every Scheduled letter whose time has passed, records Sent or Failed,
// and moves weekly and monthly letters to their next date.

const MAX_PER_RUN = 3; // keeps one run inside the function time limit
const STUCK_AFTER_MS = 30 * 60 * 1000;
const LOOKAHEAD_MS = 60 * 1000;

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const cronSecret = Deno.env.get('CRON_SECRET');
  if (!cronSecret || request.headers.get('x-cron-secret') !== cronSecret) {
    return json({ error: 'Not allowed' }, 401);
  }

  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');
  if (!resendKey || !fromEmail) return json({ error: 'Email service is not configured' }, 503);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const now = new Date();

  // A run that crashed mid-send would leave a letter in Sending forever.
  await admin.from('newsletters').update({
    status: 'Failed',
    error_message: 'Sending was interrupted. Check Resend, then send again.',
    updated_at: now.toISOString(),
  }).eq('status', 'Sending').lt('updated_at', new Date(now.getTime() - STUCK_AFTER_MS).toISOString());

  const { data: due, error } = await admin
    .from('newsletters')
    .select('id')
    .eq('status', 'Scheduled')
    // A letter set for exactly :00, :15, :30 or :45 is due at the very moment the clock fires, and
    // the clock of this function can sit a fraction of a second behind the database clock. A short
    // look-ahead makes sure that run picks it up instead of leaving it for the next one.
    .lte('scheduled_at', new Date(now.getTime() + LOOKAHEAD_MS).toISOString())
    .order('scheduled_at', { ascending: true })
    .limit(MAX_PER_RUN);
  if (error) return json({ error: 'Unable to read newsletters' }, 500);

  const results: { id: string; sent: boolean; message?: string }[] = [];

  for (const { id } of due || []) {
    // Claim it. If another run got there first this returns nothing and we skip it.
    const { data: claimed, error: claimError } = await admin
      .from('newsletters')
      .update({ status: 'Sending', error_message: null, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('status', 'Scheduled')
      .select('*')
      .maybeSingle();
    if (claimError) {
      // Say so in the response instead of skipping quietly, so the cron log shows the reason.
      results.push({ id, sent: false, message: `claim_failed: ${claimError.message}` });
      continue;
    }
    if (!claimed) continue;

    if (!claimed.subject || (!claimed.content_text && !claimed.attachment_path)) {
      await recordSendResult(admin, claimed, { ok: false, reason: 'provider', message: 'The letter has no subject or content.' }, false);
      results.push({ id, sent: false, message: 'empty letter' });
      continue;
    }

    const outcome = await sendToSubscribers(admin, claimed, resendKey, fromEmail);
    await recordSendResult(admin, claimed, outcome, false);
    results.push(outcome.ok ? { id, sent: true } : { id, sent: false, message: outcome.message });
  }

  return json({ processed: results.length, results });
});
