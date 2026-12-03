import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeadersFor, escapeHtml, json } from '../_shared/http.ts';
import { cleanText, sendMail } from '../_shared/public.ts';

// Staff-only mail for a ticket that is already saved.
// Reject tells the firm mailbox. Claim tells the client, and only when a Meet link exists.
// The ticket row is the source of the addresses, so the browser cannot choose the recipient.
//
// Deploy with JWT verification on. The caller must have manage_consultations.

const wrap = (title: string, body: string) => `<!doctype html>
<html><body style="margin:0;background:#fbf8ff;color:#131b2e;font-family:Arial,sans-serif">
<main style="max-width:600px;margin:20px auto;background:#fff;border:1px solid #e3e1eb">
<header style="background:#00288e;color:#fff;padding:20px 28px"><strong>KASM &amp; Co. Chartered Accountants</strong></header>
<article style="padding:28px;line-height:1.6">
<h1 style="font-size:20px;margin:0 0 12px">${escapeHtml(title)}</h1>
${body}
</article></main></body></html>`;

const row = (label: string, value: string) => value
  ? `<tr><td style="padding:4px 12px 4px 0;color:#5b6270;vertical-align:top">${label}</td><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`
  : '';

Deno.serve(async (request) => {
  const cors = corsHeadersFor(request);
  const reply = (body: unknown, status = 200) => json(body, status, cors);

  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return reply({ error: 'Authentication required' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');
  if (!resendKey || !fromEmail) return reply({ error: 'Email service is not configured' }, 503);

  const caller = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const { data: permission, error: permissionError } = await caller.rpc('has_permission', {
    permission_name: 'manage_consultations',
  });
  if (permissionError || !permission) return reply({ error: 'Consultation permission required' }, 403);

  const payload = await request.json().catch(() => null);
  const kind = payload?.kind;
  const ticketId = cleanText(payload?.ticketId, 80);
  const note = cleanText(payload?.note, 2000);
  if (kind !== 'reject' && kind !== 'claim') return reply({ error: 'Unknown notice' }, 400);
  if (!ticketId) return reply({ error: 'A ticket is required' }, 400);

  const admin = createClient(supabaseUrl, serviceKey);
  const { data: ticket, error: ticketError } = await admin
    .from('consultations')
    .select('id, full_name, email, phone, company, service_interested_in, preferred_date, preferred_time, confirmed_date, confirmed_time, meet_url, rejection_note')
    .eq('id', ticketId)
    .maybeSingle();
  if (ticketError || !ticket) return reply({ error: 'Ticket not found' }, 404);

  const { data: setting } = await admin.from('app_settings').select('value').eq('key', 'notification_email').maybeSingle();
  const firmEmail: string = setting?.value?.email || '';
  if (!firmEmail) return reply({ sent: false, message: 'The firm notification mailbox is not set.' });

  const { data: callerUser } = await caller.auth.getUser();
  let actor = 'A colleague';
  if (callerUser?.user?.id) {
    const { data: staff } = await admin
      .from('staff_members')
      .select('name')
      .eq('auth_user_id', callerUser.user.id)
      .maybeSingle();
    if (staff?.name) actor = staff.name;
  }

  const facts = `<table style="border-collapse:collapse;font-size:14px">
${row('Reference', ticket.id)}
${row('Name', ticket.full_name || '')}
${row('Email', ticket.email || '')}
${row('Phone', ticket.phone || '')}
${row('Company', ticket.company || '')}
${row('Service', ticket.service_interested_in || '')}
</table>`;

  if (kind === 'claim') {
    const meetUrl = (ticket.meet_url || '').trim();
    if (!meetUrl) return reply({ sent: false, message: 'The Meet link is not ready.' });
    const whenDate = ticket.confirmed_date || ticket.preferred_date || 'the agreed date';
    const whenTime = ticket.confirmed_time || ticket.preferred_time || 'the agreed time';
    const result = await sendMail(resendKey, {
      from: fromEmail,
      to: ticket.email,
      replyTo: firmEmail,
      subject: 'Your consultation is confirmed',
      html: wrap(
        'Your consultation is confirmed',
        `<p>Your ${escapeHtml(ticket.service_interested_in || 'consultation')} is confirmed for ${escapeHtml(whenDate)} at ${escapeHtml(whenTime)}.</p>
<p><a href="${escapeHtml(meetUrl)}">Join the meeting</a></p>
${facts}`,
      ),
    });
    return reply({ sent: result.ok, message: result.ok ? '' : result.reason });
  }

  const reason = ticket.rejection_note || note || 'No note was provided.';
  const result = await sendMail(resendKey, {
    from: fromEmail,
    to: firmEmail,
    replyTo: ticket.email || undefined,
    subject: `Rejected consultation ${ticket.id}`,
    html: wrap(
      'A consultation was sent back',
      `<p>${escapeHtml(actor)} sent this ticket back to Open.</p>
<p>${escapeHtml(reason)}</p>
${facts}`,
    ),
  });
  return reply({ sent: result.ok, message: result.ok ? '' : result.reason });
});
