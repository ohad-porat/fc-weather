import { sampleResponse as response } from '../../sample-response';
import { fetchForecast, forecastUrl, groupByDay, parseForecast } from '../weather';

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
