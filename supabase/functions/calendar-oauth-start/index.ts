import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeadersFor, json } from '../_shared/http.ts';

Deno.serve(async (request) => {
  const cors = corsHeadersFor(request);
  const reply = (body: unknown, status = 200) => json(body, status, cors);

  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return reply({ error: 'Authentication required' }, 401);

  const clientId = Deno.env.get('GOOGLE_CALENDAR_CLIENT_ID');
  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  if (!clientId) return reply({ error: 'Google Calendar is not configured.' }, 500);

  const caller = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authorization } },
  });
  const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: userData, error: userError } = await caller.auth.getUser();
  if (userError || !userData.user) return reply({ error: 'Authentication required' }, 401);

  const { data: staff, error: staffError } = await admin
    .from('staff_members')
    .select('id')
    .eq('auth_user_id', userData.user.id)
    .eq('status', 'Active')
    .maybeSingle();
  if (staffError || !staff) return reply({ error: 'An active staff profile is required.' }, 403);

  const state = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const { error: stateError } = await admin.from('staff_calendar_oauth_states').insert({
    state,
    staff_id: staff.id,
    expires_at: expiresAt,
  });
  if (stateError) return reply({ error: 'The calendar connection could not be started.' }, 500);

  const redirectUri = `${supabaseUrl}/functions/v1/calendar-oauth-callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/calendar.events email',
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
    state,
  });

  return reply({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` });
});
