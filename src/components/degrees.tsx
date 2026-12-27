import { StyleSheet, View } from 'react-native';

import { ThemedText } from './themed-text';

/** A big temperature such as "41°F", with the unit raised beside the number. */
export function Degrees({ value, size, color }: { value: string; size: number; color: string }) {
  const [number, unit] = value.split('°');
  const shared = { color, weight: 'number', maxFontSizeMultiplier: 1 } as const;
  return (
    <View accessible accessibilityLabel={value} style={styles.row}>
      <ThemedText {...shared} size={size} style={{ lineHeight: size, letterSpacing: -size * 0.02 }}>
        {number}
      </ThemedText>
      <ThemedText {...shared} size={size * 0.3} style={{ marginTop: size * 0.06, marginLeft: 5 }}>
        °{unit}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row' } });
