import { StyleSheet, View } from 'react-native';

import { useOrdered, usePreferences } from '../context/preferences';
import { percent } from '../lib/percent';
import { clock } from '../lib/time';
import * as units from '../lib/units';
import type { Forecast } from '../lib/weather';
import { themed, useTheme } from '../theme';
import { ThemedText } from './themed-text';

/** Everything on Today besides the current temperature. */
export function TodayDetails({ forecast: { current, hours, days } }: { forecast: Forecast }) {
  const { clockFormat } = usePreferences();
  const { design } = useTheme();
  const styles = useStyles();
  const today = days[0];
  // Non-breaking spaces, so a time never splits across two lines.
  const sunrise = clock(today.sunrise, clockFormat).replace(' ', '\u00a0');
  const sunset = clock(today.sunset, clockFormat).replace(' ', '\u00a0');
  const wind =
    current.windDirection === null ? 'Wind' : `Wind from ${units.compass(current.windDirection)}`;

  return (
    <View>
      {/* Halves already shows these beside the big numbers. */}
      {design === 'matchday' && (
        <>
          <Stat title="High" value={today.high} format={units.temperature} />
          <Stat title="Low" value={today.low} format={units.temperature} />
        </>
      )}
      <Stat title="Feels like" value={current.feelsLike} format={units.temperature} />
      <Stat title={wind} value={current.wind} format={units.speed} />
      <Stat title="Gusts" value={current.gusts} format={units.speed} />
      <Stat title="Precipitation today" value={today.precipitation} format={units.rain} />
      {today.snow ? <Stat title="Snow today" value={today.snow} format={units.snow} /> : null}
      <Stat title="Visibility" value={current.visibility} format={units.distance} />
      <View style={styles.tiles}>
        <Tile wide title="Chance of precipitation" value={percent(hours[0]?.chance ?? null)} />
        <Tile title="Humidity" value={percent(current.humidity)} />
        <Tile
          wide
          title="Sunrise and sunset"
          value={`↑\u00a0${sunrise}  ↓\u00a0${sunset}`}
          spoken={`Sunrise ${sunrise}, sunset ${sunset}`}
        />
        <Tile title="UV index (max)" value={today.uv === null ? '–' : today.uv.toFixed(0)} />
      </View>
    </View>
  );
}

type StatProps = {
  title: string;
  value: number | null;
  format: (value: number) => units.Dual;
};

/** A line with the value in both units: on either side in Matchday, in two columns in Halves. */
function Stat({ title, value, format }: StatProps) {
  const ordered = useOrdered();
  const { design } = useTheme();
  const styles = useStyles();
  const [first, second] = value === null ? ['–', '–'] : ordered(format(value));
  const cell = (text: string, style: object) => (
    <ThemedText weight="bold" size={17} style={[styles.value, style]}>
      {text}
    </ThemedText>
  );
  return (
    <View accessible accessibilityLabel={`${title}: ${first}, ${second}`} style={styles.stat}>
      {design === 'matchday' ? (
        <>
          {cell(first, styles.left)}
          <ThemedText muted size={15} style={styles.middle}>
            {title}
          </ThemedText>
          {cell(second, styles.right)}
        </>
      ) : (
        <>
          <ThemedText muted style={styles.start}>
            {title}
          </ThemedText>
          {cell(first, styles.right)}
          {cell(second, styles.right)}
        </>
      )}
    </View>
  );
}

type TileProps = { title: string; value: string; spoken?: string; wide?: boolean };

function Tile({ title, value, spoken = value, wide = false }: TileProps) {
  const styles = useStyles();
  return (
    <View
      accessible
      accessibilityLabel={`${title}: ${spoken}`}
      style={wide ? styles.wide : styles.narrow}
    >
      <ThemedText muted size={14}>
        {title}
      </ThemedText>
      <ThemedText weight="semibold">{value}</ThemedText>
    </View>
  );
}

const useStyles = themed((theme) =>
  StyleSheet.create({
    stat: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      minHeight: 43,
      borderBottomWidth: 1,
      borderBottomColor: theme.line,
    },
    value: { minWidth: 80 },

    left: { textAlign: 'left' },
    right: { textAlign: 'right' },
    middle: { flex: 1, textAlign: 'center' },
    start: { flex: 1 },
    tiles: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14, marginTop: 16 },
    wide: { width: '57%', paddingRight: 8 },
    narrow: { width: '43%' },
  }),
);
