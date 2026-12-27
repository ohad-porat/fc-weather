import { Link } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { usePreferences } from '../context/preferences';
import { useWeather } from '../context/weather';
import { clock, weekday } from '../lib/time';
import { themed, useTheme } from '../theme';
import { ThemedText } from './themed-text';

/**
 * Explains why the weather could not update. Shows nothing when all is well.
 * `inset` adds the side margins that lists do not have.
 */
export function ProblemCard({ inset = false }: { inset?: boolean }) {
  const { forecast, problem, refresh } = useWeather();
  const { clockFormat } = usePreferences();
  const { onButton } = useTheme();
  const styles = useStyles();
  if (!problem) return null;

  const denied = problem === 'location-denied';
  const savedAt = forecast?.current.time;
  return (
    <View style={[styles.card, inset && styles.inset]}>
      <ThemedText size={15} style={styles.text}>
        {denied
          ? 'Allow location to see the weather where you are, or choose a city.'
          : "Couldn't update the weather. Check your connection and try again."}
        {savedAt &&
          ` Showing the forecast from ${weekday(savedAt)}, ${clock(savedAt, clockFormat)}.`}
      </ThemedText>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={refresh} style={styles.button}>
          <ThemedText weight="semibold" size={15} color={onButton}>
            Try again
          </ThemedText>
        </Pressable>
        {denied && (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => Linking.openSettings()}
              style={styles.button}
            >
              <ThemedText weight="semibold" size={15} color={onButton}>
                Phone settings
              </ThemedText>
            </Pressable>
            <Link href="/places" asChild>
              <Pressable accessibilityRole="button" style={styles.button}>
                <ThemedText weight="semibold" size={15} color={onButton}>
                  Choose a city
                </ThemedText>
              </Pressable>
            </Link>
          </>
        )}
      </View>
    </View>
  );
}

const useStyles = themed((theme) =>
  StyleSheet.create({
    card: {
      borderWidth: 1,
      borderColor: '#ffbb42',
      borderRadius: 12,
      padding: 14,
      gap: 12,
      marginVertical: 12,
    },
    inset: { marginHorizontal: 20 },
    text: { lineHeight: 21 },
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    button: {
      backgroundColor: theme.button,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
  }),
);
