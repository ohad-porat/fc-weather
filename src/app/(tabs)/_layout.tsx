import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { TabList, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabPager } from '../../components/tab-pager';
import { useWeather } from '../../context/weather';
import { colors } from '../../theme';

const TABS = [
  { name: 'index', href: '/', title: 'Today', icon: 'white-balance-sunny' },
  { name: 'hourly', href: '/hourly', title: 'Hourly', icon: 'clock-outline' },
  { name: 'daily', href: '/daily', title: 'Daily', icon: 'calendar-week' },
] as const satisfies {
  name: string;
  href: string;
  title: string;
  icon: ComponentProps<typeof MaterialCommunityIcons>['name'];
}[];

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
      >
        <MaterialCommunityIcons name="cog-outline" size={24} color={colors.navy} />
      </Pressable>
    </Link>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<(typeof TABS)[number], 'title' | 'icon'>;

function TabButton({ title, icon, isFocused, ...props }: TabButtonProps) {
  const color = isFocused ? colors.navy : colors.muted;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      aria-selected={isFocused}
      style={styles.tab}
    >
      <MaterialCommunityIcons name={icon} color={color} size={24} />
      <Text style={[styles.tabTitle, { color }]}>{title}</Text>
    </Pressable>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <PlaceButton />
        <SettingsButton />
      </View>
      <TabPager tabs={TABS} />
      <TabList
        accessibilityRole="tablist"
        style={[styles.tabBar, { paddingBottom: insets.bottom }]}
      >
        {TABS.map(({ name, href, title, icon }) => (
          <TabTrigger key={name} name={name} href={href} asChild>
            <TabButton title={title} icon={icon} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: colors.background,
  },
  place: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 64, maxWidth: 280 },
  placeName: { color: colors.navy, fontSize: 20, fontWeight: '700', flexShrink: 1 },
  tabBar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  tab: { flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabTitle: { fontSize: 12 },
});
