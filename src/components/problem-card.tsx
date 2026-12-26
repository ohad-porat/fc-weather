import { Link } from 'expo-router';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePreferences } from '../context/preferences';
import { useWeather } from '../context/weather';
import { clock, weekday } from '../lib/time';
import { colors } from '../theme';

/** Explains why the weather could not update. Shows nothing when all is well. */
export function ProblemCard() {
  const { forecast, problem, refresh } = useWeather();
  const { clockFormat } = usePreferences();
  if (!problem) return null;

  const denied = problem === 'location-denied';
  const savedAt = forecast?.current.time;
  return (
    <View style={styles.card}>
      <Text style={styles.text}>
        {denied
          ? 'Allow location to see the weather where you are, or choose a city.'
          : "Couldn't update the weather. Check your connection and try again."}
        {savedAt && ` Showing the forecast from ${weekday(savedAt)}, ${clock(savedAt, clockFormat)}.`}
      </Text>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" onPress={refresh} style={styles.button}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
        {denied && (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => Linking.openSettings()}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Phone settings</Text>
            </Pressable>
            <Link href="/places" asChild>
              <Pressable accessibilityRole="button" style={styles.button}>
                <Text style={styles.buttonText}>Choose a city</Text>
              </Pressable>
            </Link>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 12,
    padding: 14,
    gap: 12,
    marginBottom: 20,
  },
  text: { color: colors.navy, fontSize: 15, lineHeight: 21 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  button: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  buttonText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});
