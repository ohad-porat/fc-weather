import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '../theme';
import { UnitOrderProvider } from '../unit-order';

export default function Layout() {
  return (
    <UnitOrderProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.navy,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'FC Weather' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </UnitOrderProvider>
  );
}
