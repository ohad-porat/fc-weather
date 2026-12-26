import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import { type ColorValue, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useWeather } from '../../context/weather';
import { colors } from '../../theme';

// The colors are the plain strings set below; the shared type is wider than icons accept.
const tabIcon =
  (name: ComponentProps<typeof MaterialCommunityIcons>['name']) =>
  ({ color, size }: { color: ColorValue; size: number }) => (
    <MaterialCommunityIcons name={name} color={color as string} size={size} />
  );

function PlaceButton() {
  const { name } = useWeather();
  return (
    <Link href="/places" asChild>
      <Pressable accessibilityHint="Change place" accessibilityRole="button" style={styles.place}>
        <Text numberOfLines={1} style={styles.placeName}>
          {name}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={24} color={colors.navy} />
      </Pressable>
    </Link>
  );
}

function SettingsButton() {
  return (
    <Link href="/settings" asChild>
      <Pressable
        accessibilityLabel="Settings"
        accessibilityRole="button"
        hitSlop={12}
        style={styles.settings}
      >
        <MaterialCommunityIcons name="cog-outline" size={24} color={colors.navy} />
      </Pressable>
    </Link>
  );
}

const TAB_BAR_HEIGHT = 60;

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerTitle: () => <PlaceButton />,
        headerRight: () => <SettingsButton />,
        headerTitleAlign: 'left',
        headerShadowVisible: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarLabelStyle: { fontSize: 12 },
        tabBarStyle: { height: TAB_BAR_HEIGHT + insets.bottom },
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.muted,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('white-balance-sunny') }} />
      <Tabs.Screen name="hourly" options={{ title: 'Hourly', tabBarIcon: tabIcon('clock-outline') }} />
      <Tabs.Screen name="daily" options={{ title: 'Daily', tabBarIcon: tabIcon('calendar-week') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  place: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 44, maxWidth: 280 },
  placeName: { color: colors.navy, fontSize: 20, fontWeight: '700', flexShrink: 1 },
  settings: { marginRight: 16 },
});
