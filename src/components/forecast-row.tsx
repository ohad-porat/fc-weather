import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useOrdered } from '../context/preferences';
import { condition } from '../lib/conditions';
import { percent } from '../lib/percent';
import type { Dual } from '../lib/units';
import { colors } from '../theme';

type Props = {
  title: string;
  subtitle?: string;
  code: number;
  isDay?: boolean;
  chance: number | null;
  /** Rain or snow amount, when there is any. */
  amount: Dual | null;
  /** Temperatures. */
  children: ReactNode;
};

/** One line of the hourly or daily list. */
export function ForecastRow({ title, subtitle, code, isDay, chance, amount, children }: Props) {
  const ordered = useOrdered();
  const { label, icon } = condition(code, isDay);
  return (
    <View style={styles.row}>
      <View style={styles.title}>
        <Text style={styles.titleText}>{title}</Text>
        {subtitle && <Text style={styles.muted}>{subtitle}</Text>}
      </View>
      <MaterialCommunityIcons accessibilityLabel={label} name={icon} size={30} color={colors.gold} />
      <View style={styles.temperatures}>{children}</View>
      <View style={styles.precipitation}>
        <View style={styles.chance}>
          <MaterialCommunityIcons
            accessibilityLabel="Chance of precipitation"
            name="water-outline"
            size={14}
            color={colors.muted}
          />
          <Text style={styles.muted}>{percent(chance)}</Text>
        </View>
        {amount &&
          ordered(amount).map((part) => (
            <Text key={part} style={styles.amount}>
              {part}
            </Text>
          ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { width: 104 },
  titleText: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  temperatures: { flex: 1, flexDirection: 'row', justifyContent: 'space-evenly' },
  precipitation: { width: 58, alignItems: 'flex-end' },
  chance: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  muted: { color: colors.muted, fontSize: 13 },
  amount: { color: colors.muted, fontSize: 12 },
});
