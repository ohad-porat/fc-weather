import { type ComponentType, useEffect } from 'react';
import {
  getWidgetInfo,
  registerWidgetTaskHandler,
  requestWidgetUpdate,
  type WidgetInfo,
  type WidgetRepresentation,
} from 'react-native-android-widget';

import { loadPlaces, usePlaces } from '../context/places';
import {
  loadPreferences,
  orderedBy,
  type Preferences,
  usePreferences,
} from '../context/preferences';
import { useWeather } from '../context/weather';
import type { City } from '../lib/cities';
import { fetchSnapshot, isStale, loadSnapshot, placeKey, type Snapshot } from '../lib/snapshot';
import { type Theme, themeFor } from '../theme';
import { BigNumbers, Scoreboard, SideBySide, Stacked } from './compact';
import { widgetContent } from './content';
import { Hours, Square } from './designs';
import { Empty, type WidgetProps } from './parts';
import { PlacesTable, placesThatFit } from './places';

// The names are also in app.json. Android ties placed widgets to them, so a renamed
// widget disappears from the home screen.
const ONE_PLACE: Record<string, ComponentType<WidgetProps>> = {
  SideBySide,
  Stacked,
  Scoreboard,
  BigNumbers,
  Square,
  Hours,
};
/** Shows the favorites. The others show the place selected in the app. */
const PLACES = 'Places';

type Info = Pick<WidgetInfo, 'widgetName' | 'width' | 'height'>;
type Shown = { city: City | null; snapshot: Snapshot | null };

export function draw(info: Info, preferences: Preferences, shown: Shown[], theme: Theme) {
  const { widgetName, width, height } = info;

  if (widgetName === PLACES) {
    if (!shown.length)
      return <Empty theme={theme} lines={['Star a city in FC Weather', 'to see it here']} />;
    return (
      <PlacesTable
        theme={theme}
        units={orderedBy(preferences.unitOrder)({ imperial: '°F', metric: '°C' })}
        rows={shown.map(({ city, snapshot }) => ({
          name: city!.name,
          content: snapshot && widgetContent(snapshot, preferences),
        }))}
        width={width}
        height={height}
      />
    );
  }

  const [{ snapshot }] = shown;
  const Widget = ONE_PLACE[widgetName];
  return snapshot ? (
    <Widget
      theme={theme}
      content={widgetContent(snapshot, preferences)}
      width={width}
      height={height}
    />
  ) : (
    <Empty theme={theme} lines={width < 140 ? ['Tap to', 'open'] : ['Tap to open', 'FC Weather']} />
  );
}

function renderWidget(info: Info, preferences: Preferences, shown: Shown[]): WidgetRepresentation {
  const { design, appearance } = preferences;
  const inTheme = (isDark: boolean) => draw(info, preferences, shown, themeFor(design, isDark));
  if (appearance !== 'system') return inTheme(appearance === 'dark');
  // Android picks one of the two, and switches by itself when the phone does.
  return { light: inTheme(false), dark: inTheme(true) };
}

const loadShown = (cities: (City | null)[]) =>
  Promise.all(cities.map(async (city) => ({ city, snapshot: await loadSnapshot(city) })));

/** Several widgets often want the same place at the same moment. One download will do. */
const downloads = new Map<string, Promise<Snapshot>>();

/** Downloads what is missing or old. Tells whether anything new came in. */
async function refresh(shown: Shown[]) {
  const results = await Promise.all(
    shown.map(async ({ city, snapshot }) => {
      // Android only tells the phone's position to an app in use, unless it may always see
      // it. The last known one will do, and is updated whenever the app is opened.
      const coordinates = city ?? snapshot?.coordinates;
      if (!coordinates || (snapshot && !isStale(snapshot.fetchedAt))) return false;

      const key = placeKey(city);
      const download = downloads.get(key) ?? fetchSnapshot(city, coordinates, snapshot);
      downloads.set(key, download);
      try {
        await download;
        return true;
      } catch (error) {
        console.warn('Could not refresh a widget', error);
        return false;
      } finally {
        downloads.delete(key);
      }
    }),
  );
  return results.includes(true);
}

/** Android runs this for each widget, about every half hour, also when the app is closed. */
export function registerWidgets() {
  registerWidgetTaskHandler(async ({ widgetInfo, widgetAction, renderWidget: render }) => {
    if (widgetAction === 'WIDGET_DELETED') return;

    const { favorites, selected } = await loadPlaces();
    const cities =
      widgetInfo.widgetName === PLACES ? favorites.slice(0, placesThatFit(widgetInfo)) : [selected];
    const update = async () => {
      const shown = await loadShown(cities);
      render(renderWidget(widgetInfo, await loadPreferences(), shown));
      return shown;
    };
    // First what is saved, as the download can take a while.
    if (await refresh(await update())) await update();
  });
}

const request = (widgetName: string, render: (info: WidgetInfo) => Promise<WidgetRepresentation>) =>
  requestWidgetUpdate({ widgetName, renderWidget: render }).catch((error) =>
    console.warn(`Could not update ${widgetName}`, error),
  );

/** Redraws the widgets when what they show changes in the app. */
export function useWidgetUpdates() {
  const { design, appearance, unitOrder, clockFormat } = usePreferences();
  const { favorites } = usePlaces();
  const { snapshot } = useWeather();

  useEffect(() => {
    // While a newly chosen place loads, the widgets keep the last one, under its own name.
    if (!snapshot) return;
    const preferences = { design, appearance, unitOrder, clockFormat };
    for (const widgetName of Object.keys(ONE_PLACE)) {
      request(widgetName, async (info) =>
        renderWidget(info, preferences, [{ city: null, snapshot }]),
      );
    }
  }, [design, appearance, unitOrder, clockFormat, snapshot]);

  useEffect(() => {
    let current = true;
    const preferences = { design, appearance, unitOrder, clockFormat };
    const update = () =>
      request(PLACES, async (info) =>
        renderWidget(info, preferences, await loadShown(favorites.slice(0, placesThatFit(info)))),
      );
    const run = async () => {
      await update();
      const widgets = await getWidgetInfo(PLACES);
      const most = Math.max(0, ...widgets.map(placesThatFit));
      const isNew = await refresh(await loadShown(favorites.slice(0, most)));
      // Something else may have changed in the meantime, which then has its own update.
      if (isNew && current) await update();
    };
    run().catch((error) => console.warn('Could not update the favorites', error));
    return () => {
      current = false;
    };
    // A new snapshot can be one of the favorites'.
  }, [design, appearance, unitOrder, clockFormat, favorites, snapshot]);
}
