import { clock, weekday } from '../time';

test('shows 12-hour and 24-hour time', () => {
  expect(clock('2026-12-26T00:00')).toEqual({ imperial: '12:00 AM', metric: '00:00' });
  expect(clock('2026-12-26T12:05')).toEqual({ imperial: '12:05 PM', metric: '12:05' });
  expect(clock('2026-12-26T15:30')).toEqual({ imperial: '3:30 PM', metric: '15:30' });
});

// `npm test` runs this file in time zones on both sides of UTC.
test('names the weekday regardless of the phone time zone', () => {
  expect(weekday('2026-12-26')).toBe('Saturday');
  expect(weekday('2026-12-27T00:00')).toBe('Sunday');
  expect(weekday('2026-12-27T23:00')).toBe('Sunday');
});
