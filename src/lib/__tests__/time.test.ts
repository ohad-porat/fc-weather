import { clock, clockHour, monthDay, weekday } from '../time';

test('shows 12-hour time', () => {
  expect(clock('2026-12-26T00:00', '12h')).toBe('12:00 AM');
  expect(clock('2026-12-26T12:05', '12h')).toBe('12:05 PM');
  expect(clock('2026-12-26T15:30', '12h')).toBe('3:30 PM');
  expect(clockHour('2026-12-26T15:00', '12h')).toBe('3 PM');
});

test('shows 24-hour time', () => {
  expect(clock('2026-12-26T00:00', '24h')).toBe('00:00');
  expect(clockHour('2026-12-26T15:00', '24h')).toBe('15:00');
});

// `npm test` runs this file in time zones on both sides of UTC.
test('names the day regardless of the phone time zone', () => {
  expect(weekday('2026-12-26')).toBe('Saturday');
  expect(weekday('2026-12-27T00:00')).toBe('Sunday');
  expect(weekday('2026-12-27T23:00')).toBe('Sunday');
  expect(monthDay('2027-01-01T00:00')).toBe('Jan 1');
});
