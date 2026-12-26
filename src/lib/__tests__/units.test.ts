import { compass, distance, pressure, rain, snow, speed, temperature } from '../units';

test('converts from the exact temperature, not the rounded one', () => {
  expect(temperature(20.9)).toEqual({ imperial: '70°F', metric: '21°C' });
  expect(temperature(21.4)).toEqual({ imperial: '71°F', metric: '21°C' });
});

test('handles freezing, negative and near-zero temperatures', () => {
  expect(temperature(0)).toEqual({ imperial: '32°F', metric: '0°C' });
  expect(temperature(-40)).toEqual({ imperial: '-40°F', metric: '-40°C' });
  expect(temperature(-0.3)).toEqual({ imperial: '31°F', metric: '0°C' });
});

test('converts the other measurements', () => {
  expect(speed(100)).toEqual({ imperial: '62 mph', metric: '100 km/h' });
  expect(rain(25.4)).toEqual({ imperial: '1.00 in', metric: '25.4 mm' });
  expect(snow(10)).toEqual({ imperial: '3.9 in', metric: '10.0 cm' });
  expect(distance(16093.44)).toEqual({ imperial: '10 mi', metric: '16 km' });
  expect(pressure(1013.25)).toEqual({ imperial: '29.92 inHg', metric: '1013 hPa' });
});

test('names wind directions, wrapping back to north', () => {
  expect([0, 44, 180, 270, 359].map(compass)).toEqual(['N', 'NE', 'S', 'W', 'N']);
});
