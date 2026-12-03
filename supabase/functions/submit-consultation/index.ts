import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeadersFor, escapeHtml, json } from '../_shared/http.ts';
import { cleanText, passesCaptcha, sendMail, underRateLimit, validEmail } from '../_shared/public.ts';

// Public consultation form. The browser used to insert the ticket and send the mail itself.
// Now this function does both, after a rate limit and a reCAPTCHA check:
//   1. saves the ticket (the database trigger decides Open or Assigned),
//   2. mails the firm, the client, and the partner the client asked for.
// A mail that fails never undoes the ticket. The reply tells the form which mails went out.
//
// Deploy with --no-verify-jwt: visitors are not signed in.

const PARTNER_NAMES: Record<string, string> = {
  leader_nitin_agrawal: 'Nitin Agrawal',
  leader_sunny_maskara: 'Sunny Maskara',
};

const MAX_PER_HOUR = 5;

const lines = (text: string) => escapeHtml(text).replaceAll('\n', '<br>');

function details(ticketId: string, f: Record<string, string>, partnerName: string) {
  const row = (label: string, value: string) => value
    ? `<tr><td style="padding:4px 12px 4px 0;color:#5b6270;vertical-align:top">${label}</td><td style="padding:4px 0">${lines(value)}</td></tr>`
    : '';
  return `<table style="border-collapse:collapse;font-size:14px">
${row('Reference', ticketId)}
${row('Name', f.fullName)}
${row('Email', f.email)}
${row('Phone', f.phone)}
${row('Company', f.company)}
${row('Service', f.service)}
${row('Preferred slot', [f.preferredDate, f.preferredTime].filter(Boolean).join(' at '))}
${row('Requested partner', partnerName)}
${row('Message', f.message)}
</table>`;
}

const wrap = (title: string, intro: string, body: string) => `<!doctype html>
<html><body style="margin:0;background:#fbf8ff;color:#131b2e;font-family:Arial,sans-serif">
<main style="max-width:600px;margin:20px auto;background:#fff;border:1px solid #e3e1eb">
<header style="background:#00288e;color:#fff;padding:20px 28px"><strong>KASM &amp; Co. Chartered Accountants</strong></header>
<article style="padding:28px;line-height:1.6">
<h1 style="font-size:20px;margin:0 0 12px">${escapeHtml(title)}</h1>
<p>${intro}</p>
${body}
</article></main></body></html>`;

Deno.serve(async (request) => {
  const cors = corsHeadersFor(request);
  const reply = (body: unknown, status = 200) => json(body, status, cors);

  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== 'object') return reply({ error: 'Invalid request' }, 400);

  const fullName = cleanText(payload.fullName, 120);
  const email = cleanText(payload.email, 320).toLowerCase();
  const phone = cleanText(payload.phone, 30);
  const company = cleanText(payload.company, 200);
  const service = cleanText(payload.serviceInterestedIn, 200);
  const preferredTime = cleanText(payload.preferredTime, 20);
  const message = cleanText(payload.message, 4000);
  const rawDate = cleanText(payload.preferredDate, 10);
  const preferredDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : '';
  const leaderId = cleanText(payload.requestedLeaderId, 60);

  if (fullName.length < 2) return reply({ error: 'Enter your full name.' }, 400);
  if (!validEmail(email)) return reply({ error: 'Enter a valid email address.' }, 400);
  if (phone.length < 7) return reply({ error: 'Enter a phone number between 7 and 30 characters.' }, 400);
  if (!service) return reply({ error: 'Choose the service you need.' }, 400);
  if (leaderId && !PARTNER_NAMES[leaderId]) return reply({ error: 'That partner could not be found.' }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  if (!(await underRateLimit(admin, request, 'consultation', MAX_PER_HOUR, 3600))) {
    return reply({ error: 'Too many requests from this connection. Please try again in an hour or call our office.' }, 429);
  }
  if (!(await passesCaptcha(payload.captchaToken, 'consultation_submit', request))) {
    return reply({ error: 'The spam check did not pass. Please reload the page and try again.' }, 400);
  }

  const ticketId = `con_${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
  const { data: ticket, error: insertError } = await admin
    .from('consultations')
    .insert({
      id: ticketId,
      full_name: fullName,
      email,
      phone,
      company: company || null,
      service_interested_in: service,
      preferred_date: preferredDate || null,
      preferred_time: preferredTime || null,
      message: message || null,
      // The database trigger sets kind, status and assignee from requested_leader_id.
      requested_leader_id: leaderId || null,
      created_at: new Date().toISOString(),
    })
    .select('id, status, kind, assignee_staff_id')
    .single();

  if (insertError || !ticket) {
    console.error('Consultation insert failed', insertError?.message);
    return reply({ error: 'We could not save your request. Please try again or call our office.' }, 500);
  }

  // ---- Mail. Each message is independent; a failure only changes the reply. ----
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');
  const partnerName = leaderId ? PARTNER_NAMES[leaderId] : '';
  const fields = { fullName, email, phone, company, service, preferredDate, preferredTime, message };

  let firmSent = false;
  let clientSent = false;
  let partnerSent = false;
  const problems: string[] = [];

  if (!resendKey || !fromEmail) {
    problems.push('Email delivery is not configured.');
  } else {
    const { data: setting } = await admin.from('app_settings').select('value').eq('key', 'notification_email').maybeSingle();
    const firmEmail: string = setting?.value?.email || '';

    if (!firmEmail) {
      problems.push('The firm notification mailbox is not set.');
    } else {
      const result = await sendMail(resendKey, {
        from: fromEmail,
        to: firmEmail,
        replyTo: email,
        subject: `Consultation inquiry ${ticketId}${partnerName ? ` for ${partnerName}` : ''}`,
        html: wrap('New consultation request', 'A visitor submitted a consultation request on the website.', details(ticketId, fields, partnerName)),
      });
      firmSent = result.ok;
      if (!result.ok) console.error('Firm notice failed', result.reason);
    }

    const clientResult = await sendMail(resendKey, {
      from: fromEmail,
      to: email,
      replyTo: firmEmail || undefined,
      subject: 'We received your consultation request',
      html: wrap(
        'We received your request',
        `Thank you, ${escapeHtml(fullName)}. We have recorded your ${escapeHtml(service)} request (${escapeHtml(ticketId)}). ${escapeHtml(partnerName || 'A partner')} will review it and contact you about the time you asked for.`,
        '',
      ),
    });
    clientSent = clientResult.ok;
    if (!clientResult.ok) console.error('Client confirmation failed', clientResult.reason);

    if (leaderId) {
      const { data: partnerEmail } = await admin.rpc('partner_email_for_leader', { leader: leaderId });
      if (partnerEmail) {
        const partnerResult = await sendMail(resendKey, {
          from: fromEmail,
          to: partnerEmail,
          replyTo: email,
          subject: `${fullName} asked for a consultation with you (${ticketId})`,
          html: wrap(
            'A client asked for you',
            `${escapeHtml(fullName)} asked specifically for a consultation with you. The request is on your dashboard to claim or send back.`,
            details(ticketId, fields, partnerName),
          ),
        });
        partnerSent = partnerResult.ok;
        if (!partnerResult.ok) console.error('Partner notice failed', partnerResult.reason);
      }
    }
  }

  if (!firmSent || !clientSent) {
    problems.push('The request was recorded, but the notice could not be sent.');
  }

  return reply({
    success: true,
    ticketId: ticket.id,
    status: ticket.status,
    kind: ticket.kind,
    firmSent,
    clientSent,
    partnerSent,
    message: firmSent && clientSent ? '' : problems.join(' '),
  });
});
