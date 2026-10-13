import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, json, newsletterHtml } from '../_shared/http.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return json({ error: 'Authentication required' }, 401);

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');
  if (!resendKey || !fromEmail) return json({ error: 'Email service is not configured' }, 503);

  const caller = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
  });
  const admin = createClient(supabaseUrl, serviceKey);

  const { data: permission, error: permissionError } = await caller.rpc('has_permission', {
    permission_name: 'broadcast_newsletters',
  });
  if (permissionError || !permission) return json({ error: 'Broadcast permission required' }, 403);

  const payload = await request.json().catch(() => null);
  if (!payload?.newsletterId) return json({ error: 'newsletterId is required' }, 400);

  const { data: newsletter, error: newsletterError } = await admin
    .from('newsletters')
    .select('*')
    .eq('id', payload.newsletterId)
    .single();
  if (newsletterError || !newsletter) return json({ error: 'Newsletter not found' }, 404);
  if (!newsletter.subject || !newsletter.content_text) {
    return json({ error: 'Newsletter subject and text content are required' }, 400);
  }

  const { data: subscribers, error: subscribersError } = await admin
    .from('subscribers')
    .select('email, unsubscribe_token')
    .eq('status', 'Active');
  if (subscribersError) return json({ error: 'Unable to load subscribers' }, 500);
  if (!subscribers?.length) return json({ error: 'No active subscribers' }, 409);

  await admin.from('newsletters').update({
    status: 'Sending',
    error_message: null,
    updated_at: new Date().toISOString(),
  }).eq('id', newsletter.id);

  const batch = subscribers.map((subscriber) => ({
    from: fromEmail,
    to: [subscriber.email],
    subject: newsletter.subject,
    html: newsletterHtml(newsletter, subscriber.email, subscriber.unsubscribe_token),
  }));

  const response = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(batch),
  });
  const provider = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = provider.message || `Resend returned ${response.status}`;
    await admin.from('newsletters').update({
      status: 'Failed',
      error_message: message,
      updated_at: new Date().toISOString(),
    }).eq('id', newsletter.id);
    return json({ error: message }, 502);
  }

  const providerBatchId = provider.id || provider.data?.[0]?.id || null;
  const sentAt = new Date().toISOString();
  await admin.from('newsletters').update({
    status: 'Sent',
    sent_at: sentAt,
    recipient_count: subscribers.length,
    provider_batch_id: providerBatchId,
    updated_at: sentAt,
  }).eq('id', newsletter.id);

  return json({
    success: true,
    recipientCount: subscribers.length,
    providerBatchId,
    sentAt,
  });
});
