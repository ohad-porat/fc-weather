import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useOrdered } from '../context/preferences';
import { condition } from '../lib/conditions';
import { temperature } from '../lib/units';
import type { Forecast } from '../lib/weather';
import { useTheme } from '../theme';
import { Degrees } from './degrees';
import { Stripes } from './stripes';
import { ThemedText } from './themed-text';
import { SCENE, WeatherIcon, WeatherScene } from './weather-art';

/** The current temperature in both units, filling the top of Today. */
export function TodayHero({ forecast }: { forecast: Forecast }) {
  const { design } = useTheme();
  return design === 'matchday' ? (
    <Scoreboard forecast={forecast} />
  ) : (
    <Halves forecast={forecast} />
  );
}

/** Both numbers get the size that fits the longer one, such as "-13" or "104". */
const sizeFor = (values: string[], normal: number, long: number) =>
  values.some((value) => value.split('°')[0].length > 2) ? long : normal;

function Scoreboard({ forecast: { current } }: { forecast: Forecast }) {
  const theme = useTheme();
  const values = useOrdered()(temperature(current.temperature));
  const size = sizeFor(values, 112, 84);
  return (
    <View>
      <View style={[styles.field, { backgroundColor: theme.header }]}>
        <Stripes />
        <View>
          <WeatherScene code={current.code} isDay={current.isDay} />
        </View>
      </View>
      <View style={[styles.board, { backgroundColor: theme.first }]}>
        <View style={styles.score}>
          <Degrees value={values[0]} size={size} color={theme.onFirst} />
        </View>
        <View style={styles.divider} />
        <View style={styles.score}>
          <Degrees value={values[1]} size={size} color={theme.onSecond} />
        </View>
      </View>
      <ThemedText weight="semibold" size={20} style={styles.condition}>
        {condition(current.code).label}
      </ThemedText>
    </View>
  );
}

function Halves({ forecast: { current, days } }: { forecast: Forecast }) {
  const theme = useTheme();
  const ordered = useOrdered();
  const values = ordered(temperature(current.temperature));
  const highs = ordered(temperature(days[0].high));
  const lows = ordered(temperature(days[0].low));
  const size = sizeFor(values, 136, 104);
  return (
    <>
      <Half
        value={values[0]}
        high={highs[0]}
        low={lows[0]}
        size={size}
        background={theme.first}
        color={theme.onFirst}
      >
        <WeatherIcon code={current.code} isDay={current.isDay} size={56} />
      </Half>
      <Half
        value={values[1]}
        high={highs[1]}
        low={lows[1]}
        size={size}
        background={theme.second}
        color={theme.onSecond}
      >
        <ThemedText weight="semibold" size={17} color={theme.onSecond} style={styles.right}>
          {condition(current.code).label}
        </ThemedText>
      </Half>
    </>
  );
}

type HalfProps = {
  value: string;
  high: string;
  low: string;
  size: number;
  background: string;
  color: string;
  children: ReactNode;
};

function Half({ value, high, low, size, background, color, children }: HalfProps) {
  const range = (title: string, amount: string) => (
    <ThemedText color={color}>
      {title}{' '}
      <ThemedText weight="bold" color={color}>
        {amount}
      </ThemedText>
    </ThemedText>
  );
  return (
    <View style={[styles.half, { backgroundColor: background }]}>
      <Degrees value={value} size={size} color={color} />
      <View style={styles.side}>
        {children}
        {range('High', high)}
        {range('Low', low)}
      </View>
    </View>
  );
}

const BOARD_OVERLAP = 66;

const styles = StyleSheet.create({
  field: { alignItems: 'center', height: SCENE.height + BOARD_OVERLAP },
  board: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 132,
    marginTop: -BOARD_OVERLAP,
    marginHorizontal: 16,
    borderRadius: 14,
  },
  score: { flex: 1, alignItems: 'center' },
  divider: { width: 2, height: 84, backgroundColor: '#ffbb42' },
  condition: { textAlign: 'center', marginTop: 14 },
  half: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 180,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  side: { flexShrink: 1, alignItems: 'flex-end', gap: 4 },
  right: { textAlign: 'right' },
});
