import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlacesProvider } from '../context/places';
import { PreferencesProvider } from '../context/preferences';
import { WeatherProvider } from '../context/weather';
import { colors } from '../theme';

// Opening a screen directly still puts the tabs behind it.
export const unstable_settings = { initialRouteName: '(tabs)' };

export default function Layout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <PreferencesProvider>
        <PlacesProvider>
          <WeatherProvider>
            <StatusBar style="dark" />
            <Stack
              screenOptions={{
                headerTintColor: colors.navy,
                headerShadowVisible: false,
                contentStyle: { backgroundColor: colors.background },
              }}
            >
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen name="places" options={{ title: 'Places' }} />
              <Stack.Screen name="settings" options={{ title: 'Settings' }} />
            </Stack>
          </WeatherProvider>
        </PlacesProvider>
      </PreferencesProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
