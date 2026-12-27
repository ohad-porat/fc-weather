import type { ApiResponse } from './lib/weather';

const times = Array.from({ length: 240 }, (_, i) =>
  new Date(Date.UTC(2026, 11, 26, i)).toISOString().slice(0, 16),
);
const dates = times.filter((_, i) => i % 24 === 0).map((time) => time.slice(0, 10));
const hourly = (value: (i: number) => number) => times.map((_, i) => value(i));
const daily = (value: number) => dates.map(() => value);

/** A made-up Open-Meteo reply, for tests: Saturday Dec 26 2026, 3:45 PM. */
export const sampleResponse: ApiResponse = {
  current: {
    time: '2026-12-26T15:45', temperature_2m: 1.2, apparent_temperature: -3, relative_humidity_2m: 60,
    is_day: 1, weather_code: 3, wind_speed_10m: 12, wind_gusts_10m: 30, wind_direction_10m: 270,
    visibility: 20000,
  },
  hourly: {
    time: times, temperature_2m: hourly((i) => i), weather_code: hourly(() => 0), is_day: hourly(() => 1),
    precipitation_probability: hourly((i) => i), precipitation: hourly(() => 0),
  },
  daily: {
    time: dates, weather_code: daily(61), temperature_2m_max: daily(5), temperature_2m_min: daily(-2),
    precipitation_probability_max: daily(80), precipitation_sum: daily(4), snowfall_sum: daily(0),
    uv_index_max: daily(1.4), sunrise: dates.map((d) => `${d}T07:12`), sunset: dates.map((d) => `${d}T16:18`),
  },
};
