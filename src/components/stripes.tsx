import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { useTheme } from '../theme';

const STRIPES = 10;

/** Matchday's shirt stripes, filling whatever they are placed in. Halves has none. */
export function Stripes() {
  const { stripe } = useTheme();
  const { width } = useWindowDimensions();
  if (!stripe) return null;
  const stripeWidth = width / STRIPES;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: STRIPES / 2 }, (_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: i * 2 * stripeWidth,
            width: stripeWidth,
            backgroundColor: stripe,
          }}
        />
      ))}
    </View>
  );
}
