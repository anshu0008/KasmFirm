import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/http.ts';
import { recordSendResult, sendToSubscribers } from '../_shared/newsletter.ts';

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
  if (newsletter.status === 'Sending') return json({ error: 'This newsletter is already being sent.' }, 409);
  if (!newsletter.subject || (!newsletter.content_text && !newsletter.attachment_path)) {
    return json({ error: 'A subject and either a letter body or an uploaded file are required' }, 400);
  }

  // Remember the schedule so a recurring letter returns to Scheduled afterwards.
  const { error: claimError } = await admin.from('newsletters').update({
    status: 'Sending',
    error_message: null,
    updated_at: new Date().toISOString(),
  }).eq('id', newsletter.id);
  if (claimError) return json({ error: `Could not start sending: ${claimError.message}` }, 500);

  const outcome = await sendToSubscribers(admin, newsletter, resendKey, fromEmail);
  const { data: callerUser } = await caller.auth.getUser();
  const update = await recordSendResult(admin, newsletter, outcome, true, callerUser?.user?.email ?? null);

  if (!outcome.ok) {
    return json({ error: outcome.message }, outcome.reason === 'no_subscribers' ? 409 : 502);
  }
  return json({
    success: true,
    recipientCount: outcome.recipientCount,
    failed: outcome.failed,
    providerBatchId: outcome.providerBatchId,
    sentAt: update.sent_at,
  });
});
