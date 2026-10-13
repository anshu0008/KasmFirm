import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders, json } from '../_shared/http.ts';

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const { token } = await request.json().catch(() => ({}));
  if (!/^[0-9a-f-]{36}$/i.test(token || '')) return json({ error: 'Invalid unsubscribe token' }, 400);

  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );
  const now = new Date().toISOString();
  const { data, error } = await admin
    .from('subscribers')
    .update({ status: 'Unsubscribed', unsubscribed_at: now })
    .eq('unsubscribe_token', token)
    .select('id')
    .maybeSingle();

  if (error) return json({ error: 'Unable to update subscription' }, 500);
  return json({ success: true, changed: Boolean(data) });
});
