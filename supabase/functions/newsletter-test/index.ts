import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, escapeHtml, json } from '../_shared/http.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return json({ error: 'Authentication required' }, 401);

  const caller = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: authorization } } },
  );
  const { data: allowed } = await caller.rpc('has_permission', {
    permission_name: 'manage_settings',
  });
  if (!allowed) return json({ error: 'Settings permission required' }, 403);

  const { email } = await request.json().catch(() => ({}));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '')) {
    return json({ error: 'A valid target email is required' }, 400);
  }

  const resendKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('RESEND_FROM_EMAIL');
  if (!resendKey || !fromEmail) return json({ error: 'Email service is not configured' }, 503);

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: fromEmail,
      to: [email],
      subject: 'KASM & Co. newsletter delivery test',
      html: `<p>Secure Edge Function delivery is working for <strong>${escapeHtml(email)}</strong>.</p>`,
    }),
  });
  const provider = await response.json().catch(() => ({}));
  if (!response.ok) return json({ error: provider.message || 'Provider request failed' }, 502);
  return json({ success: true, providerId: provider.id || null });
});
