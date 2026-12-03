// Newsletter schedule maths. All times are India time (Asia/Kolkata, UTC+05:30, no daylight
// saving). The Edge Function in supabase/functions/_shared/newsletter.ts uses the same rules,
// so the date the editor shows is the date the scheduler uses.

const IST_OFFSET_MS = 330 * 60 * 1000;

export const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

export const CADENCE_LABELS = {
  none: 'No schedule (keep as draft)',
  once: 'Send once',
  weekly: 'Every week',
  monthly: 'Every month',
};

export const MONTH_DAYS = Array.from({ length: 28 }, (_, index) => index + 1);

const pad = (value) => String(value).padStart(2, '0');

export function istDateAndTime(isoString) {
  if (!isoString) return { date: '', time: '' };
  const ist = new Date(new Date(isoString).getTime() + IST_OFFSET_MS);
  return {
    date: `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())}`,
    time: `${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())}`,
  };
}

// Returns the next moment this schedule fires after `from`, or null when it is incomplete.
export function nextSendAt({ cadence, date, weekday, day, time }, from = new Date()) {
  const match = /^(\d{2}):(\d{2})$/.exec(time || '');
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);

  if (cadence === 'once') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return null;
    const moment = new Date(`${date}T${pad(hour)}:${pad(minute)}:00+05:30`);
    return Number.isNaN(moment.getTime()) ? null : moment;
  }

  const ist = new Date(from.getTime() + IST_OFFSET_MS);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  const today = ist.getUTCDate();
  const at = (y, m, d) => new Date(Date.UTC(y, m, d, hour, minute) - IST_OFFSET_MS);

  if (cadence === 'weekly') {
    const target = Number(weekday);
    if (!Number.isInteger(target)) return null;
    for (let offset = 0; offset <= 7; offset += 1) {
      const candidate = at(year, month, today + offset);
      if (new Date(Date.UTC(year, month, today + offset)).getUTCDay() === target && candidate > from) {
        return candidate;
      }
    }
  }

  if (cadence === 'monthly') {
    const target = Number(day);
    if (!Number.isInteger(target)) return null;
    for (let offset = 0; offset <= 2; offset += 1) {
      const candidate = at(year, month + offset, target);
      if (candidate > from) return candidate;
    }
  }
  return null;
}

export function formatIst(moment, options = { dateStyle: 'medium', timeStyle: 'short' }) {
  if (!moment) return '';
  return new Date(moment).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', ...options });
}

// One short line for lists, e.g. "Every Friday at 10:00" or "Once, 24 Oct 2026, 10:00 am".
export function describeSchedule(newsletter) {
  const time = newsletter.sendTime || istDateAndTime(newsletter.scheduledAt).time;
  if (newsletter.cadence === 'weekly' && newsletter.sendWeekday !== null && newsletter.sendWeekday !== undefined) {
    return `Every ${WEEKDAYS[newsletter.sendWeekday]} at ${time}`;
  }
  if (newsletter.cadence === 'monthly' && newsletter.sendDay) {
    return `Monthly on day ${newsletter.sendDay} at ${time}`;
  }
  if (newsletter.status === 'Scheduled' && newsletter.scheduledAt) {
    return `Once, ${formatIst(newsletter.scheduledAt)}`;
  }
  return '';
}
