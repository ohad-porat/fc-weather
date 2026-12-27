export type ClockFormat = '12h' | '24h';

// Open-Meteo returns local wall-clock times for the forecast location, such as
// "2026-12-26T15:00". They are read as text, never through the phone's own time
// zone, so weekdays and hours are right wherever the phone is.

/** "3:05 PM" or "15:05" */
export const clock = (iso: string, format: ClockFormat) => {
  const [hour, minute] = iso.slice(11, 16).split(':');
  if (format === '24h') return `${hour}:${minute}`;
  const h = Number(hour);
  return `${h % 12 || 12}:${minute} ${h < 12 ? 'AM' : 'PM'}`;
};

/** Like `clock`, for times on the hour: "3 PM" or "15:00" */
export const clockHour = (iso: string, format: ClockFormat) =>
  clock(iso, format).replace(':00 ', ' ');

/** A moment by the phone's own clock, in the format above. */
export const isoHere = (timestamp: number) =>
  new Date(timestamp - new Date(timestamp).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const utcDate = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export const weekday = (iso: string) => WEEKDAYS[utcDate(iso).getUTCDay()];

/** "Dec 26" */
export const monthDay = (iso: string) => {
  const date = utcDate(iso);
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}`;
};
