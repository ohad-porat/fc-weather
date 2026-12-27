import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { AppRegistry, NativeModules } from 'react-native';

import app from '../../app.json';
import { save } from '../lib/storage';
import { clock, isoHere } from '../lib/time';
import { sampleResponse } from '../sample-response';
import { registerWidgets } from '../widgets/update';

// These start the same background task Android does, and read what it is told to draw.

const HERE = { latitude: 42.36, longitude: -71.06 };
const CAIRO = { id: 2, name: 'Cairo', area: 'Egypt', latitude: 30.06, longitude: 31.25 };
const LONDON = { id: 3, name: 'London', area: 'England', latitude: 51.51, longitude: -0.13 };
const MINUTE = 60 * 1000;
const SIZES = {
  SideBySide: { width: 76, height: 96 },
  Stacked: { width: 76, height: 96 },
  Scoreboard: { width: 164, height: 96 },
  BigNumbers: { width: 340, height: 96 },
  Square: { width: 164, height: 204 },
  Hours: { width: 340, height: 204 },
  Places: { width: 340, height: 204 },
};
type Name = keyof typeof SIZES;
type Node = { type: string; props: Record<string, unknown>; children?: Node[] };

const fetchMock = jest.fn();
const native = NativeModules.AndroidWidget as {
  drawWidgetById: jest.Mock;
  getWidgetInfo: jest.Mock;
};

const reply = (current = {}, daily = {}) => ({
  ok: true,
  json: async () => ({
    ...sampleResponse,
    current: { ...sampleResponse.current, ...current },
    daily: { ...sampleResponse.daily, ...daily },
  }),
});

let task: (info: object) => Promise<void>;
const update = (widgetName: Name, info = {}) =>
  task({ widgetName, widgetId: 7, widgetAction: 'WIDGET_UPDATE', ...SIZES[widgetName], ...info });

const nodes = (node: Node): Node[] => [node, ...(node.children ?? []).flatMap(nodes)];
/** Everything written on a widget, in order, from the last time it was drawn. */
const texts = (theme: 'light' | 'dark' = 'light') =>
  nodes(native.drawWidgetById.mock.lastCall![0][theme]).flatMap(({ props }) =>
    typeof props.text === 'string' ? [props.text] : [],
  );
/** Makes the saved weather look this old. */
const age = async (ms: number, key = 'snapshot:v3:current') => {
  const saved = JSON.parse((await AsyncStorage.getItem(key))!);
  await save(key, {
    ...saved,
    fetchedAt: saved.fetchedAt - ms,
    locatedAt: saved.locatedAt - ms,
  });
};
const openApp = async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await screen.findByLabelText('34°F');
};

beforeEach(async () => {
  await AsyncStorage.clear();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(AppRegistry, 'registerHeadlessTask').mockImplementation((_, provider) => {
    task = provider();
  });
  registerWidgets();
  native.drawWidgetById.mockReset();
  native.getWidgetInfo.mockReset().mockResolvedValue([]);
  globalThis.fetch = fetchMock.mockReset().mockResolvedValue(reply());
  jest
    .mocked(Location.requestForegroundPermissionsAsync)
    .mockReset()
    .mockResolvedValue({ granted: true } as Location.LocationPermissionResponse);
  jest
    .mocked(Location.getLastKnownPositionAsync)
    .mockResolvedValue({ coords: HERE } as unknown as Location.LocationObject);
  jest
    .mocked(Location.reverseGeocodeAsync)
    .mockResolvedValue([{ city: 'Boston' }] as Location.LocationGeocodedAddress[]);
});

test('app.json lists the widgets that exist', () => {
  const [, { widgets }] = app.expo.plugins.find(
    (plugin) => plugin[0] === 'react-native-android-widget',
  ) as unknown as [string, { widgets: { name: string }[] }];
  expect(widgets.map(({ name }) => name)).toEqual(Object.keys(SIZES));
});

test('before the app was ever opened, a widget asks for that', async () => {
  await update('Hours');
  expect(texts()).toEqual(['Tap to open', 'FC Weather']);
  expect(fetchMock).not.toHaveBeenCalled();
});

describe.each(['matchday', 'halves'])('%s', (design) => {
  test.each((Object.keys(SIZES) as Name[]).filter((name) => name !== 'Places'))(
    '%s shows both units, in the chosen order',
    async (name) => {
      await openApp();
      for (const unitOrder of ['imperial', 'metric']) {
        await save('preferences', { design, unitOrder });
        await update(name);
        const shown = texts();
        expect(shown).toEqual(expect.arrayContaining(['Boston', '34', '°F', '1', '°C']));
        expect(shown.indexOf('°F') < shown.indexOf('°C')).toBe(unitOrder === 'imperial');
      }
    },
  );

  test('the tall version has the details', async () => {
    await openApp();
    await save('preferences', { design, clockFormat: '24h' });
    await update('Hours', { height: 312 });
    expect(texts()).toEqual(
      expect.arrayContaining([
        'Feels like',
        '27°',
        '-3°',
        'Wind from W',
        '0.16 in',
        '4.0 mm',
        '16:00',
      ]),
    );
  });
});

test('snow replaces rain, and wind takes the spot on a dry day', async () => {
  await save('places', { favorites: [], selected: CAIRO });
  const { daily } = sampleResponse;
  fetchMock.mockResolvedValue(reply({}, { snowfall_sum: daily.time.map(() => 6) }));
  await update('Square');
  expect(texts()).toEqual(expect.arrayContaining(['Cairo', 'Snow', '2.4 in', '6.0 cm']));
  expect(texts()).not.toContain('Rain');

  await age(20 * MINUTE, 'snapshot:v3:2');
  const none = daily.time.map(() => 0);
  fetchMock.mockResolvedValue(reply({}, { snowfall_sum: none, precipitation_sum: none }));
  await update('Square');
  expect(texts()).toEqual(expect.arrayContaining(['Wind', '7 mph', '12 km/h']));
});

test('refreshes in the background, but only when the weather is old', async () => {
  await openApp();
  fetchMock.mockClear().mockResolvedValue(reply({ temperature_2m: 20 }));
  await update('Square');
  expect(fetchMock).not.toHaveBeenCalled();

  await age(20 * MINUTE);
  jest.mocked(Location.requestForegroundPermissionsAsync).mockClear();
  await update('Square');
  expect(fetchMock.mock.calls[0][0]).toContain(`latitude=${HERE.latitude}`);
  expect(texts()).toEqual(expect.arrayContaining(['Boston', '68', '20']));
  // Android would refuse the position to an app that is not open.
  expect(Location.requestForegroundPermissionsAsync).not.toHaveBeenCalled();
});

test('offline it keeps the last weather, and says how old it is', async () => {
  await openApp();
  fetchMock.mockRejectedValue(new Error('offline'));
  await age(60 * MINUTE);
  await update('Hours');
  expect(texts()).toEqual(expect.arrayContaining(['34', 'Overcast']));

  await age(24 * 60 * MINUTE);
  await update('SideBySide');
  expect(texts()).toEqual(expect.arrayContaining(['Boston', expect.stringMatching(/^\w{3} \d+$/)]));
});

describe.each(Object.keys(SIZES) as Name[])('%s', (name) => {
  test('says when it was updated, and refreshes on a tap', async () => {
    await save('places', { favorites: [CAIRO], selected: CAIRO });
    await update(name);
    const { fetchedAt } = JSON.parse((await AsyncStorage.getItem('snapshot:v3:2'))!);
    // By the phone's clock, whatever the time is in the place itself.
    expect(texts()).toContain(clock(isoHere(fetchedAt), '12h'));

    // Everything opens the app, except the time.
    const clicks = nodes(native.drawWidgetById.mock.lastCall![0].light).flatMap(
      ({ props }) => props.clickAction ?? [],
    );
    expect(clicks).toEqual(['OPEN_APP', 'REFRESH']);

    // Also when the weather is still new.
    fetchMock.mockClear().mockResolvedValue(reply({ temperature_2m: 20 }));
    native.drawWidgetById.mockClear();
    await update(name, { widgetAction: 'WIDGET_CLICK', clickAction: 'REFRESH' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [first] = native.drawWidgetById.mock.calls[0];
    expect(nodes(first.light).map(({ props }) => props.text)).toContain('Updating…');
    expect(texts().join(' ')).toMatch(/68.*20/);
    expect(texts()).not.toContain('Updating…');

    // Without a connection it goes back to the last weather.
    fetchMock.mockRejectedValue(new Error('offline'));
    await update(name, { widgetAction: 'WIDGET_CLICK', clickAction: 'REFRESH' });
    expect(texts().join(' ')).toMatch(/68.*20/);
    expect(texts()).not.toContain('Updating…');
  });
});

test('light and dark follow the phone unless one was chosen', async () => {
  await openApp();
  await update('Square');
  expect(texts('dark')).toEqual(texts('light'));
  const [both] = native.drawWidgetById.mock.lastCall!;
  expect(both.dark).not.toEqual(both.light);

  await save('preferences', { appearance: 'dark' });
  await update('Square');
  expect(native.drawWidgetById.mock.lastCall![0]).toEqual({ light: both.dark, dark: null });
});

test('changing a setting in the app redraws the widgets', async () => {
  native.getWidgetInfo.mockImplementation(async (widgetName: Name) =>
    widgetName === 'Square' ? [{ widgetName, widgetId: 7, ...SIZES.Square }] : [],
  );
  await openApp();
  await waitFor(() => expect(texts().indexOf('°F')).toBeLessThan(texts().indexOf('°C')));
  await fireEvent.press(await screen.findByLabelText('Settings'));
  await fireEvent.press(await screen.findByText('Metric first'));
  await waitFor(() => expect(texts().indexOf('°C')).toBeLessThan(texts().indexOf('°F')));
});

test('after a widget refreshed the old place, the app still looks up where you are', async () => {
  await openApp();
  await screen.unmount();
  await age(20 * MINUTE);
  await update('Square');

  jest
    .mocked(Location.reverseGeocodeAsync)
    .mockResolvedValue([{ city: 'Chicago' }] as Location.LocationGeocodedAddress[]);
  await act(() => renderRouter('./src/app', { initialUrl: '/' }));
  expect(await screen.findByText('Chicago')).toBeOnTheScreen();
});

test('several widgets refreshing the same place share one download', async () => {
  await openApp();
  await age(20 * MINUTE);
  fetchMock.mockClear();
  await Promise.all([update('Square'), update('Stacked'), update('Hours')]);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

describe('My places', () => {
  /** Answers with a different temperature for each city. */
  const weatherByCity = (offline?: typeof CAIRO) =>
    fetchMock.mockImplementation(async (url: string) => {
      if (offline && url.includes(`latitude=${offline.latitude}`)) throw new Error('offline');
      return reply({ temperature_2m: url.includes(`latitude=${CAIRO.latitude}`) ? 27 : 9 });
    });
  /** Everything but the time it was updated. */
  const table = () => texts().filter((text) => text && !/^\d+:\d\d [AP]M$/.test(text));
  const cities = (count: number) =>
    Array.from({ length: count }, (_, i) => ({ ...LONDON, id: 10 + i, name: `City ${i + 1}` }));

  test('without favorites, it says how to add one', async () => {
    await update('Places');
    expect(texts()).toEqual(['Star a city in FC Weather', 'to see it here']);
  });

  test.each(['matchday', 'halves'])('%s lists the favorites in both units', async (design) => {
    weatherByCity();
    await save('places', { favorites: [CAIRO, LONDON], selected: null });
    await save('preferences', { design });
    await update('Places');
    const rows = ['Cairo', '81°', '27°', 'London', '48°', '9°'];
    expect(table()).toEqual(['My places', '°F', '°C', ...rows]);

    await save('preferences', { design, unitOrder: 'metric' });
    await update('Places');
    expect(table().slice(0, 6)).toEqual(['My places', '°C', '°F', 'Cairo', '27°', '81°']);
  });

  test('downloads only what is old, and one failing city does not hold up the rest', async () => {
    weatherByCity(LONDON);
    await save('places', { favorites: [CAIRO, LONDON], selected: null });
    await update('Places');
    expect(table().slice(3)).toEqual(['Cairo', '81°', '27°', 'London', '–', '–']);

    fetchMock.mockClear();
    weatherByCity();
    await update('Places');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(table().slice(6)).toEqual(['London', '48°', '9°']);
  });

  test('a taller widget fits more cities, and hidden ones are not downloaded', async () => {
    weatherByCity();
    await save('places', { favorites: cities(9), selected: null });
    await update('Places');
    expect(texts()).toContain('City 4');
    expect(texts()).not.toContain('City 5');
    expect(fetchMock).toHaveBeenCalledTimes(4);

    await update('Places', { height: 312 });
    expect(texts()).toContain('City 6');
    expect(texts()).not.toContain('City 7');
  });

  test('starring a city in the app adds it to the widget', async () => {
    native.getWidgetInfo.mockImplementation(async (widgetName: Name) =>
      widgetName === 'Places' ? [{ widgetName, widgetId: 7, ...SIZES.Places }] : [],
    );
    await openApp();
    await waitFor(() => expect(texts()).toContain('to see it here'));

    fetchMock.mockImplementation(async (url: string) =>
      url.includes('geocoding')
        ? {
            ok: true,
            json: async () => ({
              results: [{ ...CAIRO, feature_code: 'PPLC', admin1: 'Cairo', country: CAIRO.area }],
            }),
          }
        : reply({ temperature_2m: 27 }),
    );
    await fireEvent.press(await screen.findByText('Boston'));
    await fireEvent.changeText(await screen.findByLabelText('Search for a city'), 'Cairo');
    await fireEvent.press(await screen.findByLabelText('Add Cairo to favorites'));
    await waitFor(() => expect(texts()).toEqual(expect.arrayContaining(['Cairo', '81°', '27°'])));
  });
});
