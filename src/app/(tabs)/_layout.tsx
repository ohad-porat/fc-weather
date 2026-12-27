import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { TabList, Tabs, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Stripes } from '../../components/stripes';
import { TabPager } from '../../components/tab-pager';
import { ThemedText } from '../../components/themed-text';
import { useWeather } from '../../context/weather';
import { themed, useTheme } from '../../theme';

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
  const { onHeader } = useTheme();
  return (
    <Link href="/places" asChild>
      <Pressable accessibilityHint="Change place" accessibilityRole="button" style={styles.place}>
        <ThemedText
          numberOfLines={1}
          weight="bold"
          size={21}
          color={onHeader}
          style={styles.placeName}
        >
          {name}
        </ThemedText>
        <MaterialCommunityIcons name="chevron-down" size={24} color={onHeader} />
      </Pressable>
    </Link>
  );
}

function SettingsButton() {
  const { onHeader } = useTheme();
  return (
    <Link href="/settings" asChild>
      <Pressable accessibilityLabel="Settings" accessibilityRole="button" hitSlop={12}>
        <MaterialCommunityIcons name="cog-outline" size={24} color={onHeader} />
      </Pressable>
    </Link>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> &
  Pick<(typeof TABS)[number], 'title' | 'icon'>;

function TabButton({ title, icon, isFocused, ...props }: TabButtonProps) {
  const theme = useTheme();
  const color = isFocused ? theme.text : theme.muted;
  return (
    <Pressable {...props} accessibilityRole="tab" aria-selected={isFocused} style={styles.tab}>
      <MaterialCommunityIcons name={icon} color={color} size={24} />
      <ThemedText weight={isFocused ? 'bold' : 'regular'} size={13} color={color}>
        {title}
      </ThemedText>
    </Pressable>
  );
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { header, tabBar } = useStyles();
  return (
    <Tabs>
      <View style={[header, { paddingTop: insets.top }]}>
        <Stripes />
        <PlaceButton />
        <SettingsButton />
      </View>
      <TabPager tabs={TABS} />
      <TabList accessibilityRole="tablist" style={[tabBar, { paddingBottom: insets.bottom }]}>
        {TABS.map(({ name, href, title, icon }) => (
          <TabTrigger key={name} name={name} href={href} asChild>
            <TabButton title={title} icon={icon} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}

const useStyles = themed((theme) =>
  StyleSheet.create({
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      backgroundColor: theme.header,
    },
    tabBar: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: theme.line,
      backgroundColor: theme.background,
    },
  }),
);

const styles = StyleSheet.create({
  place: { flexDirection: 'row', alignItems: 'center', gap: 2, height: 64, maxWidth: 280 },
  placeName: { flexShrink: 1 },
  tab: { flex: 1, height: 60, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
