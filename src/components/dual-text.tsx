import { StyleSheet, Text, type TextStyle, View } from 'react-native';

import type { Dual } from '../lib/units';
import { colors } from '../theme';
import { useOrdered } from '../unit-order';

type Props = { value: Dual; size?: number; gap?: number; stacked?: boolean; style?: TextStyle };

/** Shows a value in both systems with equal weight, in the user's chosen order. */
export function DualText({ value, size = 16, gap = 10, stacked = false, style }: Props) {
  const text = [styles.text, { fontSize: size }, style];
  return (
    <View style={[styles.row, stacked ? styles.stacked : { columnGap: gap }]}>
      {useOrdered()(value).map((part) => (
        <Text key={part} style={text}>
          {part}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  stacked: { flexDirection: 'column', alignItems: 'center' },
  text: { color: colors.navy, fontWeight: '600' },
});
