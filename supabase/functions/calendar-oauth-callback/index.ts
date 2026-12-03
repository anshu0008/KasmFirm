import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { googleEmail, googleToken } from '../_shared/calendar.ts';

function redirectTo(siteUrl: string, result: string) {
  return new Response(null, {
    status: 302,
    headers: { Location: `${siteUrl}/admin?calendar=${result}` },
  });
}

Deno.serve(async (request) => {
  const siteUrl = Deno.env.get('PUBLIC_SITE_URL') || 'http://localhost:3000';
  if (request.method !== 'GET') {
    return new Response('Method not allowed', { status: 405 });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code') || '';
  const state = url.searchParams.get('state') || '';
  if (!code || !state) return redirectTo(siteUrl, 'error');

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: pending, error: stateError } = await admin
    .from('staff_calendar_oauth_states')
    .select('staff_id, expires_at')
    .eq('state', state)
    .maybeSingle();

  await admin.from('staff_calendar_oauth_states').delete().eq('state', state);
  if (stateError || !pending || new Date(pending.expires_at) < new Date()) {
    return redirectTo(siteUrl, 'error');
  }

  const clientId = Deno.env.get('GOOGLE_CALENDAR_CLIENT_ID') || '';
  const clientSecret = Deno.env.get('GOOGLE_CALENDAR_CLIENT_SECRET') || '';
  if (!clientId || !clientSecret) return redirectTo(siteUrl, 'error');

  try {
    const tokens = await googleToken({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: `${supabaseUrl}/functions/v1/calendar-oauth-callback`,
      grant_type: 'authorization_code',
    });
    if (!tokens.refresh_token) return redirectTo(siteUrl, 'error');

    const email = await googleEmail(tokens.access_token);
    const { error } = await admin.from('staff_calendar_connections').upsert({
      staff_id: pending.staff_id,
      google_email: email,
      refresh_token: tokens.refresh_token,
      connected_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (error) return redirectTo(siteUrl, 'error');
    return redirectTo(siteUrl, 'connected');
  } catch {
    return redirectTo(siteUrl, 'error');
  }
});
