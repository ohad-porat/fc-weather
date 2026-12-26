import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { type Preferences, usePreferences } from '../context/preferences';
import { colors } from '../theme';

type Option<T> = { value: T; title: string; example: string };

const UNIT_ORDERS: Option<Preferences['unitOrder']>[] = [
  { value: 'imperial', title: 'Imperial first', example: '70°F / 21°C' },
  { value: 'metric', title: 'Metric first', example: '21°C / 70°F' },
];
const CLOCK_FORMATS: Option<Preferences['clockFormat']>[] = [
  { value: '12h', title: '12-hour', example: '4:18 PM' },
  { value: '24h', title: '24-hour', example: '16:18' },
];

export default function Settings() {
  const { unitOrder, clockFormat, update } = usePreferences();
  return (
    <ScrollView contentContainerStyle={styles.page}>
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
      <Text
        accessibilityRole="link"
        style={styles.credit}
        onPress={() => Linking.openURL('https://open-meteo.com/')}
      >
        Weather data by Open-Meteo.com (CC BY 4.0)
      </Text>
    </ScrollView>
  );
}

function Choice<T extends string>({
  title, options, value, onChange,
}: { title: string; options: Option<T>[]; value: T; onChange: (value: T) => void }) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={title}>
      <Text style={styles.heading}>{title}</Text>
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
            <View>
              <Text style={styles.title}>{option.title}</Text>
              <Text style={styles.example}>{option.example}</Text>
            </View>
            <MaterialCommunityIcons
              name={checked ? 'radiobox-marked' : 'radiobox-blank'}
              size={24}
              color={colors.navy}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, gap: 28 },
  heading: { color: colors.muted, fontSize: 14, fontWeight: '600', marginBottom: 4 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { color: colors.navy, fontSize: 17, fontWeight: '600' },
  example: { color: colors.muted, fontSize: 14, marginTop: 2 },
  credit: { color: colors.muted, textDecorationLine: 'underline' },
});
