import { type ApiResponse, fetchForecast, forecastUrl, groupByDay, parseForecast } from '../weather';

const times = Array.from({ length: 240 }, (_, i) =>
  new Date(Date.UTC(2026, 11, 26, i)).toISOString().slice(0, 16),
);
const dates = times.filter((_, i) => i % 24 === 0).map((time) => time.slice(0, 10));
const hourly = (value: (i: number) => number) => times.map((_, i) => value(i));
const daily = (value: number) => dates.map(() => value);

const response: ApiResponse = {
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

test('starts the hourly forecast at the current hour and covers seven days', () => {
  const { hours, days } = parseForecast(response);
  expect(hours[0]).toMatchObject({ time: '2026-12-26T15:00', temperature: 15, chance: 15 });
  expect(hours.at(-1)?.time).toBe('2027-01-01T23:00');
  expect(days).toHaveLength(10);
  expect(days[0]).toMatchObject({ high: 5, low: -2, sunset: '2026-12-26T16:18' });
});

test('groups the rest of today, then full days', () => {
  const groups = groupByDay(parseForecast(response).hours);
  expect(groups.map(({ data }) => data.length)).toEqual([9, 24, 24, 24, 24, 24, 24]);
  expect(groups[1].date).toBe('2026-12-27');
  expect(groups[1].data[0].time).toBe('2026-12-27T00:00');
});

test('sends a rounded position', () => {
  const url = forecastUrl({ latitude: 42.123456, longitude: -71.987654 });
  expect(url).toContain('latitude=42.12&longitude=-71.99&');
});

test('reports a refused request instead of returning bad data', async () => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 429 });
  await expect(fetchForecast({ latitude: 1, longitude: 1 })).rejects.toThrow('429');
});
