import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { ThemedText } from './themed-text';

/** The bar above a group of forecast rows. */
export function Band({ title, note }: { title: string; note: string }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.band,
        { backgroundColor: theme.band },
        theme.design === 'matchday' ? styles.centered : styles.start,
      ]}
    >
      <ThemedText accessibilityRole="header" weight="bold" color={theme.onBand}>
        {title}
      </ThemedText>
      <ThemedText size={15} color={theme.bandMuted}>
        {note}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { flexDirection: 'row', alignItems: 'baseline', gap: 8, paddingVertical: 8 },
  centered: { justifyContent: 'center' },
  start: { paddingHorizontal: 24 },
});
