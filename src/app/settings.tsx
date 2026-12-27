import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '../components/themed-text';
import { type Preferences, usePreferences } from '../context/preferences';
import { themed, useTheme } from '../theme';

type Option<T> = { value: T; title: string; example?: string };

const DESIGNS: Option<Preferences['design']>[] = [
  { value: 'matchday', title: 'Matchday', example: 'A scoreboard, with one unit on each side' },
  { value: 'halves', title: 'Halves', example: 'Simple, with one unit in each half' },
];
const APPEARANCES: Option<Preferences['appearance']>[] = [
  { value: 'system', title: 'System', example: 'Same as your phone' },
  { value: 'light', title: 'Light' },
  { value: 'dark', title: 'Dark' },
];
const UNIT_ORDERS: Option<Preferences['unitOrder']>[] = [
  { value: 'imperial', title: 'Imperial first', example: '70°F / 21°C' },
  { value: 'metric', title: 'Metric first', example: '21°C / 70°F' },
];
const CLOCK_FORMATS: Option<Preferences['clockFormat']>[] = [
  { value: '12h', title: '12-hour', example: '4:18 PM' },
  { value: '24h', title: '24-hour', example: '16:18' },
];

export default function Settings() {
  const { design, appearance, unitOrder, clockFormat, update } = usePreferences();
  const styles = useStyles();
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Choice
        title="Design"
        options={DESIGNS}
        value={design}
        onChange={(value) => update({ design: value })}
      />
      <Choice
        title="Theme"
        options={APPEARANCES}
        value={appearance}
        onChange={(value) => update({ appearance: value })}
      />
      <Choice
        title="Unit order"
        options={UNIT_ORDERS}
        value={unitOrder}
        onChange={(value) => update({ unitOrder: value })}
      />
      <Choice
        title="Time format"
        options={CLOCK_FORMATS}
        value={clockFormat}
        onChange={(value) => update({ clockFormat: value })}
      />
      <ThemedText
        accessibilityRole="link"
        muted
        size={14}
        style={styles.credit}
        onPress={() => Linking.openURL('https://open-meteo.com/')}
      >
        Weather data by Open-Meteo.com (CC BY 4.0)
      </ThemedText>
    </ScrollView>
  );
}

function Choice<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { text } = useTheme();
  const styles = useStyles();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={title}>
      <ThemedText accessibilityRole="header" muted weight="semibold" size={14}>
        {title}
      </ThemedText>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => onChange(option.value)}
            style={styles.option}
          >
            <View style={styles.names}>
              <ThemedText weight="semibold" size={17}>
                {option.title}
              </ThemedText>
              {option.example && (
                <ThemedText muted size={14}>
                  {option.example}
                </ThemedText>
              )}
            </View>
            <MaterialCommunityIcons
              name={checked ? 'radiobox-marked' : 'radiobox-blank'}
              size={24}
              color={text}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = themed((theme) =>
  StyleSheet.create({
    page: { padding: 20, gap: 28 },
    option: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 56,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.line,
    },
    names: { flex: 1 },
    credit: { textDecorationLine: 'underline' },
  }),
);
