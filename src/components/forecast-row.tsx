import { StyleSheet, View } from 'react-native';

import { useOrdered } from '../context/preferences';
import { percent } from '../lib/percent';
import type { Dual } from '../lib/units';
import { themed, useTheme } from '../theme';
import { ThemedText } from './themed-text';
import { WeatherIcon } from './weather-art';

type Props = {
  title: string;
  subtitle?: string;
  code: number;
  isDay?: boolean;
  chance: number | null;
  /** The temperature, or the day's high. */
  main: Dual;
  low?: Dual;
  /** Rain or snow amount, when there is any. */
  amount: Dual | null;
};

/** One line of the hourly or daily list, with each unit in its own column. */
export function ForecastRow({ title, subtitle, code, isDay, chance, main, low, amount }: Props) {
  const ordered = useOrdered();
  const { design } = useTheme();
  const styles = useStyles();
  const matchday = design === 'matchday';

  const column = (unit: 0 | 1) => (
    <View
      style={[
        matchday ? styles.side : styles.half,
        unit === 1 && (matchday ? styles.end : styles.second),
      ]}
    >
      <ThemedText weight="number" size={matchday ? 26 : 20}>
        {ordered(main)[unit]}
      </ThemedText>
      {low && (
        <ThemedText weight="number" muted size={matchday ? 20 : 16}>
          {ordered(low)[unit]}
        </ThemedText>
      )}
      {amount && (
        <ThemedText muted size={13}>
          {ordered(amount)[unit]}
        </ThemedText>
      )}
    </View>
  );
  const name = (
    <View style={matchday ? styles.name : styles.time}>
      <ThemedText
        weight="semibold"
        size={15}
        // "Wednesday" only just fits a narrow phone.
        numberOfLines={1}
        adjustsFontSizeToFit
        style={matchday && styles.nameText}
      >
        {title}
      </ThemedText>
      {subtitle && (
        <ThemedText muted size={13} style={matchday && styles.nameText}>
          {subtitle}
        </ThemedText>
      )}
    </View>
  );
  const sky = (
    <>
      <WeatherIcon code={code} isDay={isDay} size={28} />
      <ThemedText
        accessibilityLabel={`${percent(chance)} chance of precipitation`}
        muted
        size={14}
        style={matchday ? styles.after : styles.chance}
      >
        {percent(chance)}
      </ThemedText>
    </>
  );

  return matchday ? (
    <View style={styles.row}>
      {column(0)}
      <View style={styles.middle}>
        {name}
        {sky}
      </View>
      {column(1)}
    </View>
  ) : (
    <View style={styles.row}>
      {name}
      {sky}
      {column(0)}
      {column(1)}
    </View>
  );
}

const useStyles = themed((theme) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 50,
      paddingHorizontal: theme.design === 'matchday' ? 20 : 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.line,
    },
    chance: { width: 42, textAlign: 'right' },
    // Matchday: a unit at each edge, everything else between them.
    side: { width: 66, paddingVertical: 7 },
    end: { alignItems: 'flex-end' },
    middle: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
    name: { flex: 1, marginRight: 8 },
    after: { flex: 1, marginLeft: 8 },
    nameText: { textAlign: 'right' },
    // Halves: two columns with a line between them.
    time: { width: 84 },
    half: {
      flex: 1,
      alignSelf: 'stretch',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingVertical: 8,
      paddingRight: 12,
    },
    second: {
      alignItems: 'flex-start',
      paddingLeft: 12,
      paddingRight: 0,
      borderLeftWidth: 1,
      borderLeftColor: theme.line,
    },
  }),
);
