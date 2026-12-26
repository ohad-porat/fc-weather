import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { UnitOrder } from '../lib/storage';
import { colors } from '../theme';
import { useUnitOrder } from '../unit-order';

const OPTIONS: { order: UnitOrder; title: string; example: string }[] = [
  { order: 'imperial', title: 'Imperial first', example: '70°F  21°C' },
  { order: 'metric', title: 'Metric first', example: '21°C  70°F' },
];

export default function Settings() {
  const { order, setOrder } = useUnitOrder();

  return (
    <View style={styles.page}>
      <Text style={styles.heading}>Unit order</Text>
      <View accessibilityRole="radiogroup">
        {OPTIONS.map((option) => (
          <Pressable
            key={option.order}
            accessibilityRole="radio"
            accessibilityState={{ checked: order === option.order }}
            onPress={() => setOrder(option.order)}
            style={styles.option}
          >
            <View>
              <Text style={styles.title}>{option.title}</Text>
              <Text style={styles.muted}>{option.example}</Text>
            </View>
            <MaterialCommunityIcons
              name={order === option.order ? 'radiobox-marked' : 'radiobox-blank'}
              size={24}
              color={colors.navy}
            />
          </Pressable>
        ))}
      </View>
      <Text
        accessibilityRole="link"
        style={styles.credit}
        onPress={() => Linking.openURL('https://open-meteo.com/')}
      >
        Weather data by Open-Meteo.com (CC BY 4.0)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20 },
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
  muted: { color: colors.muted, fontSize: 14, marginTop: 2 },
  credit: { color: colors.muted, marginTop: 28, textDecorationLine: 'underline' },
});
