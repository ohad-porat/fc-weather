import type { Dual } from './units';

// Open-Meteo returns local wall-clock times for the forecast location, such as
// "2026-12-26T15:00". They are read as text, never through the phone's own time
// zone, so weekdays and hours are right wherever the phone is.

export const clock = (iso: string): Dual => {
  const [hour, minute] = iso.slice(11, 16).split(':');
  const h = Number(hour);
  return {
    imperial: `${h % 12 || 12}:${minute} ${h < 12 ? 'AM' : 'PM'}`,
    metric: `${hour}:${minute}`,
  };
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const weekday = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
};
