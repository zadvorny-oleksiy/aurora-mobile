/*
 * Date helpers. A "day" is a calendar date in the SALON's time zone as `YYYY-MM-DD`, the same as the
 * API's `date` parameter; instants are ISO strings in UTC. The phone's own time zone is never used
 * for booking logic.
 */

/** Today's date in `timeZone`, as YYYY-MM-DD. */
export function todayIn(timeZone: string, now = new Date()): string {
  return dayOf(now.toISOString(), timeZone);
}

/** The calendar day an instant falls on in `timeZone`. */
export function dayOf(instant: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date(instant));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** `day` plus `count` calendar days. Pure date arithmetic, no time zones involved. */
export function addDays(day: string, count: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + count)).toISOString().slice(0, 10);
}

/** `count` consecutive days starting at `first`. */
export function daysFrom(first: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(first, i));
}

/** A calendar day for people: "Mon", "7", "Dec". Uses UTC noon so no zone can shift the date. */
export function dayParts(day: string, locale: string) {
  const date = new Date(`${day}T12:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(date);
  return {
    weekday: format({ weekday: 'short' }),
    day: format({ day: 'numeric' }),
    month: format({ month: 'short' }),
    long: format({ weekday: 'long', day: 'numeric', month: 'long' }),
  };
}

/** Clock time of an instant in the salon: "09:30". */
export function formatTime(instant: string, timeZone: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(instant));
}

/** Full date of an instant in the salon: "Monday, 7 December". */
export function formatLongDate(instant: string, timeZone: string, locale: string): string {
  return dayParts(dayOf(instant, timeZone), locale).long;
}
