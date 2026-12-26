import { parseCities } from '../cities';

const position = { latitude: 1, longitude: 2 };

test('lists towns before airports and tells same-named places apart', () => {
  const cities = parseCities([
    { ...position, id: 1, name: 'London Airport', feature_code: 'AIRP', country: 'Canada' },
    { ...position, id: 2, name: 'London', feature_code: 'PPLC', admin1: 'England', country: 'United Kingdom' },
    { ...position, id: 3, name: 'London', feature_code: 'PPL', admin1: 'Ontario', country: 'Canada' },
  ]);
  expect(cities.map(({ id }) => id)).toEqual([2, 3, 1]);
  expect(cities[0].area).toBe('England, United Kingdom');
  expect(cities[1].area).toBe('Ontario, Canada');
});

test('does not repeat the name in the area, and copes with no results', () => {
  const [city] = parseCities([{ ...position, id: 1, name: 'New York', admin1: 'New York', country: 'United States' }]);
  expect(city.area).toBe('United States');
  expect(parseCities(undefined)).toEqual([]);
});
