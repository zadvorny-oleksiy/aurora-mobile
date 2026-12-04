import {
  addDays,
  dayOf,
  dayParts,
  daysFrom,
  formatLongDate,
  formatTime,
  todayIn,
} from '@/lib/dates';
import { formatDuration, formatPrice } from '@/lib/format';
import { en } from '@/i18n/en';
import { uk } from '@/i18n/uk';

const KYIV = 'Europe/Kyiv';

describe('salon days', () => {
  it('uses the salon time zone, not the phone or UTC', () => {
    // 22:30 UTC on 6 Dec is already 00:30 on 7 Dec in Kyiv (UTC+2).
    expect(todayIn(KYIV, new Date('2026-12-06T22:30:00Z'))).toBe('2026-12-07');
    expect(dayOf('2026-12-06T21:59:00Z', KYIV)).toBe('2026-12-06');
  });

  it('adds days across months, years and DST changes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29'); // DST starts 28 March in Kyiv
    expect(daysFrom('2026-02-27', 3)).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
  });

  it('formats days and times for people', () => {
    expect(dayParts('2026-12-07', 'en-GB')).toEqual({
      weekday: 'Mon',
      day: '7',
      month: 'Dec',
      long: 'Monday 7 December',
    });
    expect(formatTime('2026-12-07T07:00:00.000Z', KYIV, 'en-GB')).toBe('09:00');
    expect(formatLongDate('2026-12-06T22:30:00.000Z', KYIV, 'en-GB')).toBe('Monday 7 December');
  });
});

describe('format', () => {
  it('prices come in minor units', () => {
    expect(formatPrice(4500, 'EUR', 'en-GB')).toBe('€45.00');
    expect(formatPrice(4500, 'EUR', 'uk-UA').replace(/\s/g, ' ')).toBe('45,00 €');
  });

  it('durations read naturally', () => {
    expect(formatDuration(30, en.common.duration)).toBe('30 min');
    expect(formatDuration(60, en.common.duration)).toBe('1 h');
    expect(formatDuration(90, en.common.duration)).toBe('1 h 30 min');
    expect(formatDuration(90, uk.common.duration)).toBe('1 год 30 хв');
  });
});
