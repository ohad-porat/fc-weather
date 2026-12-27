import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { sampleResponse } from '../sample-response';

// These run the real app, every screen and route included. Only the phone's
// location, its storage and the network are stand-ins.

const BOSTON = { id: 1, name: 'Boston', area: 'Massachusetts', latitude: 42.36, longitude: -71.06 };
const CAIRO = { id: 2, name: 'Cairo', area: 'Egypt', latitude: 30.06, longitude: 31.25 };

const reply = (temperature = 1.2) => ({
  ok: true,
  json: async () => ({
    ...sampleResponse,
    current: { ...sampleResponse.current, temperature_2m: temperature },
  }),
});
const fetchMock = jest.fn();

const openApp = (initialUrl = '/') => renderRouter('./src/app', { initialUrl });
const saveSettings = (settings: object) =>
  AsyncStorage.setItem('preferences', JSON.stringify(settings));
/** The name also holds the icon's own character, hence the loose match. */
const tab = (name: RegExp) => screen.findByRole('tab', { name });
const press = (element: Parameters<typeof fireEvent.press>[0]) => fireEvent.press(element);
/** Temperatures in the order they appear on the visible screen, left to right. */
const temperatures = async () =>
  (await screen.findAllByText(/^-?\d+°[FC]$/)).map((element) => element.props.children);

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  globalThis.fetch = fetchMock.mockReset().mockResolvedValue(reply());
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValue({ granted: true } as Location.LocationPermissionResponse);
  jest
    .mocked(Location.getLastKnownPositionAsync)
    .mockResolvedValue({ coords: BOSTON } as unknown as Location.LocationObject);
  jest
    .mocked(Location.reverseGeocodeAsync)
    .mockResolvedValue([{ city: 'Boston' }] as Location.LocationGeocodedAddress[]);
});

describe.each(['matchday', 'halves'])('%s', (design) => {
  test('Today shows the weather here in both units', async () => {
    await saveSettings({ design });
    await openApp();
    expect(await screen.findByLabelText('34°F')).toBeOnTheScreen();
    expect(screen.getByLabelText('1°C')).toBeOnTheScreen();
    expect(screen.getByText('Boston')).toBeOnTheScreen();
    expect(screen.getByText('Overcast')).toBeOnTheScreen();
    expect(screen.getByLabelText('Feels like: 27°F, -3°C')).toBeOnTheScreen();
    expect(screen.getByLabelText('Wind from W: 7 mph, 12 km/h')).toBeOnTheScreen();
    expect(screen.getByLabelText('Precipitation today: 0.16 in, 4.0 mm')).toBeOnTheScreen();
    expect(screen.getByLabelText(/Sunrise 7:12\sAM, sunset 4:18\sPM/)).toBeOnTheScreen();
  });

  test('Hourly starts now, and Daily pairs each high with its low', async () => {
    await saveSettings({ design });
    await openApp();
    await press(await tab(/Hourly/));
    expect(screen.getByText('Now')).toBeOnTheScreen();
    expect(screen.getByText('4 PM')).toBeOnTheScreen();
    expect((await temperatures()).slice(0, 4)).toEqual(['59°F', '15°C', '61°F', '16°C']);

    await press(await tab(/Daily/));
    expect(screen.getByText('Next 10 days')).toBeOnTheScreen();
    expect((await temperatures()).slice(0, 4)).toEqual(['41°F', '28°F', '5°C', '-2°C']);
  });

  test('"Metric first" swaps the sides on every tab', async () => {
    await saveSettings({ design, unitOrder: 'metric' });
    await openApp();
    expect(await screen.findByLabelText('Feels like: -3°C, 27°F')).toBeOnTheScreen();
    await press(await tab(/Hourly/));
    expect((await temperatures()).slice(0, 2)).toEqual(['15°C', '59°F']);
    await press(await tab(/Daily/));
    expect((await temperatures()).slice(0, 4)).toEqual(['5°C', '-2°C', '41°F', '28°F']);
  });
});

test('settings apply at once and survive a restart', async () => {
  const chosen = ['Halves', 'Dark', 'Metric first', '24-hour'];
  await openApp();
  await press(await screen.findByLabelText('Settings'));
  for (const name of chosen) await press(await screen.findByText(name));
  await screen.unmount();

  await openApp();
  // High and Low only get their own lines in Matchday.
  expect(await screen.findByLabelText('Feels like: -3°C, 27°F')).toBeOnTheScreen();
  expect(screen.queryByLabelText(/^High:/)).toBeNull();
  expect(screen.getByLabelText(/Sunrise 07:12, sunset 16:18/)).toBeOnTheScreen();
  expect(screen.getByText('Feels like')).toHaveStyle({ color: '#a3b5ce' });
  await press(screen.getByLabelText('Settings'));
  for (const name of chosen) {
    expect(screen.getByRole('radio', { name: new RegExp(`^${name}`) })).toBeChecked();
  }
});

test.each([
  ['/settings', 'Unit order'],
  ['/places', 'Current location'],
])('%s can be opened directly', async (url, text) => {
  await openApp(url);
  expect(await screen.findByText(text)).toBeOnTheScreen();
});

test('a slow reply for one place never shows under another', async () => {
  await AsyncStorage.setItem(
    'places',
    JSON.stringify({ favorites: [BOSTON, CAIRO], selected: BOSTON }),
  );
  let answerBoston = (_: ReturnType<typeof reply>) => {};
  fetchMock.mockImplementation((url: string) =>
    url.includes('latitude=42.36')
      ? new Promise((resolve) => (answerBoston = resolve))
      : Promise.resolve(reply(30)),
  );

  await openApp();
  await press(await screen.findByText('Boston'));
  await press(await screen.findByText('Cairo'));
  expect(await screen.findByLabelText('86°F')).toBeOnTheScreen();
  await act(async () => answerBoston(reply(-10)));

  expect(screen.getByText('Cairo')).toBeOnTheScreen();
  expect(screen.getByLabelText('86°F')).toBeOnTheScreen();
  expect(screen.queryByLabelText('14°F')).toBeNull();
});

test('without location permission, it offers to choose a city', async () => {
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockResolvedValue({ granted: false } as Location.LocationPermissionResponse);
  await openApp();
  expect(await screen.findByText(/Allow location to see the weather/)).toBeOnTheScreen();
  await press(screen.getByText('Choose a city'));
  expect(await screen.findByLabelText('Search for a city')).toBeOnTheScreen();
});

test('without a connection, it says so, and "Try again" recovers', async () => {
  fetchMock.mockRejectedValueOnce(new Error('offline'));
  await openApp();
  expect(await screen.findByText(/Couldn't update the weather/)).toBeOnTheScreen();
  await press(screen.getByText('Try again'));
  expect(await screen.findByLabelText('34°F')).toBeOnTheScreen();
  expect(screen.queryByText(/Couldn't update/)).toBeNull();
});
