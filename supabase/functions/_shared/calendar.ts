export function parseKolkataSlot(date: string, time: string) {
  const day = String(date || '').trim().slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!day) return null;

  const cleaned = String(time || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const ampm = cleaned.match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/);
  const twentyFour = cleaned.match(/^(\d{1,2}):(\d{2})$/);
  let hours = 0;
  let minutes = 0;

  if (ampm) {
    hours = Number(ampm[1]);
    minutes = Number(ampm[2] || 0);
    if (ampm[3] === 'pm' && hours < 12) hours += 12;
    if (ampm[3] === 'am' && hours === 12) hours = 0;
  } else if (twentyFour) {
    hours = Number(twentyFour[1]);
    minutes = Number(twentyFour[2]);
  } else {
    return null;
  }

  if (hours > 23 || minutes > 59) return null;

  const pad = (value: number) => String(value).padStart(2, '0');
  const startMinutes = hours * 60 + minutes + 45;
  const endHours = Math.floor(startMinutes / 60) % 24;
  const endMins = startMinutes % 60;
  const nextDay = startMinutes >= 24 * 60;
  const endDate = nextDay
    ? new Date(Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3]) + 1))
    : null;
  const endYear = endDate ? endDate.getUTCFullYear() : Number(day[1]);
  const endMonth = endDate ? pad(endDate.getUTCMonth() + 1) : day[2];
  const endDay = endDate ? pad(endDate.getUTCDate()) : day[3];

  return {
    start: `${day[1]}-${day[2]}-${day[3]}T${pad(hours)}:${pad(minutes)}:00`,
    end: `${endYear}-${endMonth}-${endDay}T${pad(endHours)}:${pad(endMins)}:00`,
    timeZone: 'Asia/Kolkata',
  };
}

export async function googleToken(body: Record<string, string>) {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error_description || payload.error || 'Google token exchange failed.');
  }
  return payload as { access_token: string; refresh_token?: string; id_token?: string };
}

export async function googleEmail(accessToken: string) {
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const payload = await response.json();
  if (!response.ok || !payload.email) {
    throw new Error('Google account email could not be read.');
  }
  return String(payload.email);
}

export async function upsertCalendarEvent(accessToken: string, eventId: string | null, event: Record<string, unknown>) {
  const path = eventId
    ? `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`
    : 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
  const response = await fetch(`${path}?conferenceDataVersion=1&sendUpdates=all`, {
    method: eventId ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
  });
  const payload = await response.json();
  if (!response.ok) {
    if (eventId && response.status === 404) {
      return upsertCalendarEvent(accessToken, null, event);
    }
    throw new Error(payload.error?.message || 'The calendar event could not be saved.');
  }
  const meetUrl = payload.hangoutLink
    || payload.conferenceData?.entryPoints?.find((entry: { entryPointType?: string }) => entry.entryPointType === 'video')?.uri
    || '';
  return {
    calendarEventId: String(payload.id || ''),
    meetUrl: String(meetUrl || ''),
  };
}
