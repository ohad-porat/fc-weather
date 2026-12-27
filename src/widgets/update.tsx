import { useEffect } from 'react';
import {
  registerWidgetTaskHandler,
  requestWidgetUpdate,
  type WidgetInfo,
  type WidgetRepresentation,
} from 'react-native-android-widget';

import { loadPlaces } from '../context/places';
import { loadPreferences, type Preferences, usePreferences } from '../context/preferences';
import { useWeather } from '../context/weather';
import { fetchSnapshot, isStale, loadSnapshot, type Snapshot } from '../lib/snapshot';
import { type Theme, themeFor } from '../theme';
import { widgetContent } from './content';
import { Empty, Hours, SideBySide, Square } from './designs';

// The names are also in app.json. Android ties placed widgets to them, so a renamed
// widget disappears from the home screen.
const WIDGETS = { SideBySide, Square, Hours };

export function renderWidget(
  { widgetName, width, height }: Pick<WidgetInfo, 'widgetName' | 'width' | 'height'>,
  preferences: Preferences,
  snapshot: Snapshot | null,
): WidgetRepresentation {
  const Widget = WIDGETS[widgetName as keyof typeof WIDGETS];
  const draw = (theme: Theme) =>
    snapshot ? (
      <Widget
        theme={theme}
        content={widgetContent(snapshot, preferences)}
        width={width}
        height={height}
      />
    ) : (
      <Empty theme={theme} width={width} />
    );

  const { design, appearance } = preferences;
  if (appearance !== 'system') return draw(themeFor(design, appearance === 'dark'));
  // Android picks one of the two, and switches by itself when the phone does.
  return { light: draw(themeFor(design, false)), dark: draw(themeFor(design, true)) };
}

/** Android runs this for each widget, about every half hour, also when the app is closed. */
export function registerWidgets() {
  registerWidgetTaskHandler(async ({ widgetInfo, widgetAction, renderWidget: render }) => {
    if (widgetAction === 'WIDGET_DELETED') return;

    const [preferences, { selected }] = await Promise.all([loadPreferences(), loadPlaces()]);
    const saved = await loadSnapshot(selected);
    // Right away, as the download can take a while.
    render(renderWidget(widgetInfo, preferences, saved));

    // Android only tells the phone's position to an app in use, unless it may always see
    // it. The last known one will do, and is updated whenever the app is opened.
    const coordinates = selected ?? saved?.coordinates;
    if (!coordinates || (saved && !isStale(saved.fetchedAt))) return;
    try {
      const snapshot = await fetchSnapshot(selected, coordinates, saved);
      render(renderWidget(widgetInfo, preferences, snapshot));
    } catch (error) {
      console.warn('Could not refresh a widget', error);
    }
  });
}

/** Redraws the widgets when what they show changes in the app. */
export function useWidgetUpdates() {
  const { design, appearance, unitOrder, clockFormat } = usePreferences();
  const { snapshot } = useWeather();

  useEffect(() => {
    // While a newly chosen place loads, the widgets keep the last one, under its own name.
    if (!snapshot) return;
    const preferences = { design, appearance, unitOrder, clockFormat };
    for (const widgetName of Object.keys(WIDGETS)) {
      requestWidgetUpdate({
        widgetName,
        renderWidget: (info) => renderWidget(info, preferences, snapshot),
      }).catch((error) => console.warn(`Could not update ${widgetName}`, error));
    }
  }, [design, appearance, unitOrder, clockFormat, snapshot]);
}
