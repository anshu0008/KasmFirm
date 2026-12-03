import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeadersFor, json } from '../_shared/http.ts';
import { googleToken, parseKolkataSlot, upsertCalendarEvent } from '../_shared/calendar.ts';

Deno.serve(async (request) => {
  const cors = corsHeadersFor(request);
  const reply = (body: unknown, status = 200) => json(body, status, cors);

  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);

  const authorization = request.headers.get('Authorization');
  if (!authorization) return reply({ error: 'Authentication required' }, 401);

  const clientId = Deno.env.get('GOOGLE_CALENDAR_CLIENT_ID');
  const clientSecret = Deno.env.get('GOOGLE_CALENDAR_CLIENT_SECRET');
  if (!clientId || !clientSecret) {
    return reply({ reason: 'not_configured', error: 'Google Calendar is not configured.' }, 200);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const caller = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: authorization } },
  });
  const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const { data: userData, error: userError } = await caller.auth.getUser();
  if (userError || !userData.user) return reply({ error: 'Authentication required' }, 401);

  const { data: staff } = await admin
    .from('staff_members')
    .select('id, name')
    .eq('auth_user_id', userData.user.id)
    .eq('status', 'Active')
    .maybeSingle();
  if (!staff) return reply({ error: 'An active staff profile is required.' }, 403);

  const payload = await request.json().catch(() => null);
  const ticketId = String(payload?.ticketId || '').trim();
  if (!ticketId) return reply({ error: 'A ticket id is required.' }, 400);

  const { data: ticket } = await admin
    .from('consultations')
    .select('*')
    .eq('id', ticketId)
    .maybeSingle();
  if (!ticket) return reply({ error: 'Consultation inquiry not found' }, 404);
  if (ticket.assignee_staff_id !== staff.id) {
    return reply({ error: 'This ticket is waiting on another employee.' }, 403);
  }
  if (ticket.status !== 'Pending') {
    return reply({ error: 'Claim the ticket before a Meet is created.' }, 400);
  }

  const { data: connection } = await admin
    .from('staff_calendar_connections')
    .select('refresh_token, google_email')
    .eq('staff_id', staff.id)
    .maybeSingle();
  if (!connection) return reply({ reason: 'not_connected' });

  const slot = parseKolkataSlot(ticket.confirmed_date, ticket.confirmed_time);
  if (!slot) {
    return reply({ reason: 'invalid_slot', error: 'The agreed date and time could not be read.' });
  }

  try {
    const tokens = await googleToken({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: connection.refresh_token,
      grant_type: 'refresh_token',
    });

    const requestId = ticket.calendar_event_id || ticket.id;
    const event = {
      summary: `KASM consultation with ${ticket.full_name}`,
      description: [
        ticket.service_interested_in,
        ticket.message,
        `Client: ${ticket.email}`,
      ].filter(Boolean).join('\n\n'),
      start: { dateTime: slot.start, timeZone: slot.timeZone },
      end: { dateTime: slot.end, timeZone: slot.timeZone },
      attendees: [{ email: ticket.email, displayName: ticket.full_name }],
      conferenceData: {
        createRequest: {
          requestId,
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
    };

    const saved = await upsertCalendarEvent(tokens.access_token, ticket.calendar_event_id, event);
    const { data: updated, error } = await admin
      .from('consultations')
      .update({
        meet_url: saved.meetUrl || null,
        calendar_event_id: saved.calendarEventId || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', ticket.id)
      .select()
      .single();
    if (error) return reply({ reason: 'save_failed', error: error.message });

    return reply({
      meetUrl: updated.meet_url,
      calendarEventId: updated.calendar_event_id,
      googleEmail: connection.google_email,
    });
  } catch (error) {
    return reply({
      reason: 'google_failed',
      error: error instanceof Error ? error.message : 'The Meet invite could not be created.',
    });
  }
});
