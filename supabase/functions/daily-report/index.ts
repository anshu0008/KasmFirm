import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeadersFor, escapeHtml, json } from '../_shared/http.ts';

// Two ways in:
//  1. The scheduler (pg_cron) sends the x-cron-secret header. The function decides whether
//     today's report is due, sends at most one per day, and retries a failure up to 3 times.
//  2. A signed-in employee with manage_settings (the "Send test report" button). That always
//     sends, covers the last 24 hours, and does not touch the schedule state.

const IST_OFFSET_MS = 330 * 60 * 1000;
const MAX_ATTEMPTS = 3;
const MAX_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

type ReportState = {
  date?: string;
  status?: 'sent' | 'failed';
  attempts?: number;
  at?: string;
  error?: string;
  lastReportAt?: string;
};

function toMinutes(time: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time || '');
  if (!match) return 18 * 60;
  return Math.min(23, Number(match[1])) * 60 + Math.min(59, Number(match[2]));
}

function istClock(now: Date) {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  return {
    date: ist.toISOString().slice(0, 10),
    minutes: ist.getUTCHours() * 60 + ist.getUTCMinutes(),
  };
}

function formatIst(date: Date) {
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function ageLabel(createdAt: string, now: Date) {
  const hours = Math.floor((now.getTime() - new Date(createdAt).getTime()) / 3600000);
  if (hours < 1) return 'under 1 hour';
  if (hours < 48) return `${hours} hour${hours === 1 ? '' : 's'}`;
  return `${Math.floor(hours / 24)} days`;
}

// deno-lint-ignore no-explicit-any
async function buildReport(admin: any, from: Date, to: Date) {
  const fromIso = from.toISOString();
  const toIso = to.toISOString();

  // Completed tickets are read from the ticket itself (completed_at and assignee), so the
  // report is right even for tickets finished before the change log existed.
  const [arrivedResult, completedResult, staffResult, openResult] = await Promise.all([
    admin.from('consultations')
      .select('id, full_name, service_interested_in, kind, status')
      .gte('created_at', fromIso).lt('created_at', toIso)
      .order('created_at', { ascending: true }),
    admin.from('consultations')
      .select('id, full_name, service_interested_in, assignee_staff_id, completed_at')
      .not('completed_at', 'is', null)
      .gte('completed_at', fromIso).lt('completed_at', toIso)
      .order('completed_at', { ascending: true }),
    admin.from('staff_members').select('id, name'),
    admin.from('consultations')
      .select('id, full_name, service_interested_in, status, assignee_staff_id, created_at')
      .in('status', ['Open', 'Assigned', 'Pending'])
      .order('created_at', { ascending: true }),
  ]);

  for (const result of [arrivedResult, completedResult, staffResult, openResult]) {
    if (result.error) throw new Error(result.error.message);
  }

  const staffNames = new Map<string, string>(
    (staffResult.data || []).map((row: { id: string; name: string }) => [row.id, row.name]),
  );
  const nameFor = (id: string | null) => (id ? staffNames.get(id) || 'A former employee' : 'Not recorded');

  const open = openResult.data || [];
  const count = (status: string) => open.filter((row: { status: string }) => row.status === status).length;

  return {
    arrived: arrivedResult.data || [],
    completed: (completedResult.data || []).map((row: Record<string, string>) => ({
      client: row.full_name,
      service: row.service_interested_in,
      by: nameFor(row.assignee_staff_id),
      at: row.completed_at,
    })),
    counts: { Open: count('Open'), Assigned: count('Assigned'), Pending: count('Pending') },
    waiting: open.slice(0, 15).map((row: Record<string, string>) => ({
      client: row.full_name,
      service: row.service_interested_in,
      status: row.status,
      owner: row.assignee_staff_id ? nameFor(row.assignee_staff_id) : 'Unassigned',
      age: ageLabel(row.created_at, to),
    })),
    waitingTotal: open.length,
  };
}

type Report = Awaited<ReturnType<typeof buildReport>>;

function reportHtml(report: Report, from: Date, to: Date) {
  const cell = 'padding:8px 10px;border-bottom:1px solid #e3e1eb;text-align:left;font-size:14px';
  const head = 'padding:8px 10px;border-bottom:2px solid #00288e;text-align:left;font-size:12px;color:#444653';
  const stat = (label: string, value: number) =>
    `<td style="padding:12px;text-align:center;border:1px solid #e3e1eb"><div style="font-size:26px;font-weight:700;color:#00288e">${value}</div><div style="font-size:12px;color:#444653">${label}</div></td>`;

  const completedRows = report.completed.length
    ? `<table style="width:100%;border-collapse:collapse"><tr><th style="${head}">Client</th><th style="${head}">Completed by</th><th style="${head}">When</th></tr>${
      report.completed.map((row) => `<tr><td style="${cell}">${escapeHtml(row.client)}<br><span style="font-size:12px;color:#444653">${escapeHtml(row.service)}</span></td><td style="${cell}">${escapeHtml(row.by)}</td><td style="${cell}">${escapeHtml(formatIst(new Date(row.at)))}</td></tr>`).join('')}</table>`
    : '<p style="margin:6px 0;color:#444653">No tickets were completed in this period.</p>';

  const arrivedRows = report.arrived.length
    ? `<table style="width:100%;border-collapse:collapse"><tr><th style="${head}">Client</th><th style="${head}">Service</th><th style="${head}">Type</th></tr>${
      // deno-lint-ignore no-explicit-any
      report.arrived.map((row: any) => `<tr><td style="${cell}">${escapeHtml(row.full_name)}</td><td style="${cell}">${escapeHtml(row.service_interested_in)}</td><td style="${cell}">${row.kind === 'personal' ? 'Personal request' : 'General'}</td></tr>`).join('')}</table>`
    : '<p style="margin:6px 0;color:#444653">No new enquiries in this period.</p>';

  const waitingRows = report.waiting.length
    ? `<table style="width:100%;border-collapse:collapse"><tr><th style="${head}">Client</th><th style="${head}">Status</th><th style="${head}">With</th><th style="${head}">Waiting</th></tr>${
      report.waiting.map((row) => `<tr><td style="${cell}">${escapeHtml(row.client)}<br><span style="font-size:12px;color:#444653">${escapeHtml(row.service)}</span></td><td style="${cell}">${escapeHtml(row.status)}</td><td style="${cell}">${escapeHtml(row.owner)}</td><td style="${cell}">${escapeHtml(row.age)}</td></tr>`).join('')}</table>${
      report.waitingTotal > report.waiting.length ? `<p style="font-size:12px;color:#444653">Showing the oldest ${report.waiting.length} of ${report.waitingTotal}.</p>` : ''}`
    : '<p style="margin:6px 0;color:#444653">Nothing is waiting. Every ticket is completed or archived.</p>';

  return `<!doctype html>
<html><body style="margin:0;background:#fbf8ff;color:#131b2e;font-family:Arial,sans-serif">
<main style="max-width:640px;margin:20px auto;background:#fff;border:1px solid #e3e1eb">
<header style="background:#00288e;color:#fff;padding:24px">
<strong>KASM &amp; Co. daily enquiry report</strong><br>
<span style="font-size:13px">${escapeHtml(formatIst(from))} to ${escapeHtml(formatIst(to))} (IST)</span>
</header>
<article style="padding:24px;line-height:1.5">
<table style="width:100%;border-collapse:collapse"><tr>
${stat('Arrived', report.arrived.length)}${stat('Completed', report.completed.length)}
</tr></table>
<table style="width:100%;border-collapse:collapse;margin-top:8px"><tr>
${stat('Open now', report.counts.Open)}${stat('Assigned now', report.counts.Assigned)}${stat('Pending now', report.counts.Pending)}
</tr></table>
<h2 style="font-size:16px;margin:24px 0 4px">Arrived</h2>${arrivedRows}
<h2 style="font-size:16px;margin:24px 0 4px">Completed</h2>${completedRows}
<h2 style="font-size:16px;margin:24px 0 4px">Still waiting</h2>${waitingRows}
</article>
<footer style="padding:16px;background:#f4f2fc;text-align:center;font-size:12px">
You get this every day, even when nothing happened. If it stops arriving, the report job has failed.
</footer></main></body></html>`;
}

Deno.serve(async (request) => {
  const cors = corsHeadersFor(request);
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405, cors);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');
  const cronSecret = Deno.env.get('CRON_SECRET');
  const admin = createClient(supabaseUrl, serviceKey);

  const isCron = Boolean(cronSecret) && request.headers.get('x-cron-secret') === cronSecret;
  if (!isCron) {
    const authorization = request.headers.get('Authorization');
    if (!authorization) return json({ error: 'Authentication required' }, 401, cors);
    const caller = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authorization } } });
    const { data: allowed, error } = await caller.rpc('has_permission', { permission_name: 'manage_settings' });
    if (error || !allowed) return json({ error: 'Settings permission required' }, 403, cors);
  }

  if (!resendKey || !fromEmail) return json({ error: 'Email service is not configured' }, 503, cors);

  const { data: rows, error: settingsError } = await admin
    .from('app_settings')
    .select('key, value')
    .in('key', ['notification_email', 'daily_report', 'daily_report_state']);
  if (settingsError) return json({ error: 'Unable to read settings' }, 500, cors);

  const setting = (key: string) => rows?.find((row: { key: string }) => row.key === key)?.value;
  const firmEmail: string = setting('notification_email')?.email || '';
  const config = { enabled: true, time: '18:00', ...(setting('daily_report') || {}) };
  const state: ReportState = setting('daily_report_state') || {};

  const now = new Date();
  const clock = istClock(now);

  if (isCron) {
    if (!config.enabled) return json({ skipped: 'disabled' }, 200, cors);
    const doneToday = state.date === clock.date
      && (state.status === 'sent' || (state.attempts || 0) >= MAX_ATTEMPTS);
    if (clock.minutes < toMinutes(config.time) || doneToday) return json({ skipped: 'not_due' }, 200, cors);
  }

  const recordFailure = async (message: string) => {
    if (!isCron) return;
    const attempts = state.date === clock.date ? (state.attempts || 0) + 1 : 1;
    await admin.from('app_settings').upsert({
      key: 'daily_report_state',
      value: { ...state, date: clock.date, status: 'failed', attempts, at: now.toISOString(), error: message },
      updated_at: now.toISOString(),
    });
  };

  if (!firmEmail) {
    await recordFailure('The firm notification mailbox is not set.');
    return json({ error: 'The firm notification mailbox is not set.' }, 409, cors);
  }

  // Scheduled reports cover everything since the last successful report, so nothing falls
  // between two reports. A test report covers the last 24 hours.
  let from = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  if (isCron && state.lastReportAt) {
    from = new Date(Math.max(new Date(state.lastReportAt).getTime(), now.getTime() - MAX_WINDOW_MS));
  }

  try {
    const report = await buildReport(admin, from, now);
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: fromEmail,
        to: [firmEmail],
        subject: `${isCron ? '' : '[Test] '}KASM daily enquiry report: ${report.arrived.length} new, ${report.counts.Open} open`,
        html: reportHtml(report, from, now),
      }),
    });
    const provider = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(provider.message || `Resend returned ${response.status}`);

    if (isCron) {
      await admin.from('app_settings').upsert({
        key: 'daily_report_state',
        value: { date: clock.date, status: 'sent', attempts: (state.date === clock.date ? state.attempts || 0 : 0) + 1, at: now.toISOString(), lastReportAt: now.toISOString() },
        updated_at: now.toISOString(),
      });
    }
    return json({ success: true, sentTo: firmEmail, arrived: report.arrived.length, test: !isCron }, 200, cors);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The report could not be sent.';
    await recordFailure(message);
    return json({ error: message }, 502, cors);
  }
});
