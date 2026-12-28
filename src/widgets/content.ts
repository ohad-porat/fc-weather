import { orderedBy, type Preferences } from '../context/preferences';
import { condition } from '../lib/conditions';
import { percent } from '../lib/percent';
import type { Snapshot } from '../lib/snapshot';
import { clock, clockHour, isoHere, monthDay } from '../lib/time';
import * as units from '../lib/units';

/** A value in both units, in the order the user chose. */
export type Pair = [string, string];
type Row = { title: string; values: Pair };

export type Content = ReturnType<typeof widgetContent>;

const HOURS = 5;
const OLD_AFTER_MS = 2 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Everything the widgets write, as text. */
export function widgetContent(snapshot: Snapshot, preferences: Preferences, now = Date.now()) {
  const { forecast, name, fetchedAt } = snapshot;
  const { current, hours, days } = forecast;
  const today = days[0];
  const ordered = orderedBy(preferences.unitOrder);

  const pair = (value: number | null, format: (value: number) => units.Dual): Pair =>
    value === null ? ['–', '–'] : ordered(format(value));
  /** "41°": which side is which is clear from the big numbers. */
  const degrees = (celsius: number) =>
    pair(celsius, units.temperature).map((text) => text.slice(0, -1)) as Pair;

  const wind: Row = {
    title:
      current.windDirection === null ? 'Wind' : `Wind from ${units.compass(current.windDirection)}`,
    values: pair(current.wind, units.speed),
  };
  const falling = precipitation();

  function precipitation(): (Row & { short: string }) | null {
    const row = (short: string, values: Pair) => ({
      short,
      title: today.chance === null ? short : `${short}, ${percent(today.chance)}`,
      values,
    });
    // Amounts too small to show would read as "0.0".
    if (today.snow && today.snow >= 0.1) return row('Snow', pair(today.snow, units.snow));
    if (today.precipitation && today.precipitation >= 0.1) {
      return row('Rain', pair(today.precipitation, units.rain));
    }
    return null;
  }

  // Without a connection the numbers can get old. Say so, rather than pass them off as current.
  const age = now - fetchedAt;
  const asOf =
    age < OLD_AFTER_MS
      ? null
      : `As of ${
          age < DAY_MS
            ? clockHour(`${isoHere(fetchedAt).slice(0, 13)}:00`, preferences.clockFormat)
            : monthDay(isoHere(fetchedAt))
        }`;

  const here = isoHere(fetchedAt);
  const updated =
    here.slice(0, 10) === isoHere(now).slice(0, 10)
      ? clock(here, preferences.clockFormat)
      : monthDay(here);

  return {
    /** When the weather was downloaded, by the phone's clock. */
    updated,
    place: name ?? 'Current location',
    label: condition(current.code).label,
    /** Only for old weather, to mark one city among others. */
    asOf,
    code: current.code,
    isDay: current.isDay,
    temperature: pair(current.temperature, units.temperature),
    high: degrees(today.high),
    low: degrees(today.low),
    feelsLike: degrees(current.feelsLike),
    /** The one extra line that fits everywhere: rain or snow if any is expected, or else wind. */
    extra: falling ?? { short: 'Wind', title: 'Wind', values: wind.values },
    details: [
      { title: 'Feels like', values: degrees(current.feelsLike) },
      ...(falling
        ? [falling, wind]
        : [wind, { title: 'Gusts', values: pair(current.gusts, units.speed) }]),
    ] as Row[],
    // The first hour is the current one.
    hours: hours.slice(1, HOURS + 1).map((hour) => ({
      time: clockHour(hour.time, preferences.clockFormat),
      code: hour.code,
      isDay: hour.isDay,
      temperature: degrees(hour.temperature),
      chance: percent(hour.chance),
    })),
  };
}
