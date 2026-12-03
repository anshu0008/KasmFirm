import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeadersFor, json } from '../_shared/http.ts';
import { cleanText, passesCaptcha, underRateLimit, validEmail } from '../_shared/public.ts';

// Public newsletter signup. The browser used to insert the row itself. Now this function does it,
// after a rate limit and a reCAPTCHA check. An address that is already on the list gets a
// friendly note and is not changed. An address that unsubscribed stays unsubscribed here, so a
// stranger cannot sign up someone else's address again after that person opted out. Staff can
// reactivate it from the Subscribers page.
//
// Deploy with --no-verify-jwt: visitors are not signed in.

const MAX_PER_HOUR = 10;

Deno.serve(async (request) => {
  const cors = corsHeadersFor(request);
  const reply = (body: unknown, status = 200) => json(body, status, cors);

  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  const payload = await request.json().catch(() => null);
  if (!payload || typeof payload !== 'object') return reply({ error: 'Invalid request' }, 400);

  const email = cleanText(payload.email, 320).toLowerCase();
  const source = cleanText(payload.source, 60).replace(/[^A-Za-z0-9 &._-]/g, '') || 'Website Form';
  if (!validEmail(email)) return reply({ error: 'Enter a valid email address.' }, 400);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  if (!(await underRateLimit(admin, request, 'subscribe', MAX_PER_HOUR, 3600))) {
    return reply({ error: 'Too many signups from this connection. Please try again later.' }, 429);
  }
  if (!(await passesCaptcha(payload.captchaToken, 'newsletter_subscribe', request))) {
    return reply({ error: 'The spam check did not pass. Please reload the page and try again.' }, 400);
  }

  const { error } = await admin.from('subscribers').insert({
    id: `sub_${Date.now()}${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
    email,
    status: 'Active',
    source,
    subscribed_at: new Date().toISOString(),
  });

  if (error?.code === '23505') {
    return reply({
      success: true,
      email,
      message: 'This address is already registered. Use the unsubscribe link in any briefing to manage delivery.',
    });
  }
  if (error) {
    console.error('Subscriber insert failed', error.message);
    return reply({ error: 'We could not complete the signup. Please try again.' }, 500);
  }

  return reply({
    success: true,
    email,
    message: 'Successfully subscribed to KASM & Co. Weekly Financial Briefings.',
  });
});
