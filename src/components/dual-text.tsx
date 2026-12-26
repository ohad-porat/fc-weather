import { StyleSheet, Text, View } from 'react-native';

import { useOrdered } from '../context/preferences';
import type { Dual } from '../lib/units';
import { colors } from '../theme';

type Props = { value: Dual; size?: number; stacked?: boolean };

/** Shows a value in both systems with equal weight, in the user's chosen order. */
export function DualText({ value, size = 16, stacked = false }: Props) {
  const [first, second] = useOrdered()(value);
  const text = [styles.text, { fontSize: size }];

  if (stacked) {
    return (
      <View style={styles.stacked}>
        <Text style={text}>{first}</Text>
        <Text style={text}>{second}</Text>
      </View>
    );
  }
  return (
    <Text style={text}>
      {first}
      <Text style={styles.slash}> / </Text>
      {second}
    </Text>
  );
}

const styles = StyleSheet.create({
  stacked: { alignItems: 'center' },
  text: { color: colors.navy, fontWeight: '600' },
  slash: { color: colors.slash, fontWeight: '400' },
});
