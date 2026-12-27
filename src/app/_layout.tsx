import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Appearance, StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { PlacesProvider } from '../context/places';
import { PreferencesProvider, usePreferences } from '../context/preferences';
import { WeatherProvider } from '../context/weather';
import { useTheme } from '../theme';
import { useWidgetUpdates } from '../widgets/update';

// Opening a screen directly still puts the tabs behind it.
export const unstable_settings = { anchor: '(tabs)' };

// The splash screen stays until the saved design is known, so no other one flashes by.
SplashScreen.preventAutoHideAsync();

export default function Layout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <PreferencesProvider>
        <PlacesProvider>
          <WeatherProvider>
            <Screens />
          </WeatherProvider>
        </PlacesProvider>
      </PreferencesProvider>
    </GestureHandlerRootView>
  );
}

function Screens() {
  const theme = useTheme();
  const { appearance } = usePreferences();
  useWidgetUpdates();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  // Tells Android too, so its own buttons and dialogs match a chosen theme.
  useEffect(() => {
    Appearance.setColorScheme(appearance === 'system' ? 'auto' : appearance);
  }, [appearance]);

  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: theme.header },
          headerTintColor: theme.onHeader,
          headerTitleStyle: { fontFamily: theme.fonts.bold },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: theme.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="places" options={{ title: 'Places' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
