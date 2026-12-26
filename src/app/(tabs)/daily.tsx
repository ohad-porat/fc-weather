import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { DualText } from '../../components/dual-text';
import { ForecastRow } from '../../components/forecast-row';
import { ProblemCard } from '../../components/problem-card';
import { useWeather } from '../../context/weather';
import { monthDay, weekday } from '../../lib/time';
import { type Dual, rain, snow, temperature } from '../../lib/units';
import type { Day } from '../../lib/weather';
import { colors } from '../../theme';

const amount = (day: Day): Dual | null => {
  if (day.snow) return snow(day.snow);
  return day.precipitation ? rain(day.precipitation) : null;
};

export default function Daily() {
  const { forecast, refreshing, refresh } = useWeather();
  return (
    <FlatList
      data={forecast?.days}
      keyExtractor={(day) => day.date}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={styles.problem}>
          <ProblemCard />
        </View>
      }
      renderItem={({ item: day, index }) => (
        <ForecastRow
          title={index === 0 ? 'Today' : weekday(day.date)}
          subtitle={monthDay(day.date)}
          code={day.code}
          chance={day.chance}
          amount={amount(day)}
        >
          <View style={styles.temperature}>
            <Text style={styles.muted}>High</Text>
            <DualText value={temperature(day.high)} stacked />
          </View>
          <View style={styles.temperature}>
            <Text style={styles.muted}>Low</Text>
            <DualText value={temperature(day.low)} stacked />
          </View>
        </ForecastRow>
      )}
    />
  );
}

const styles = StyleSheet.create({
  problem: { paddingHorizontal: 20 },
  temperature: { alignItems: 'center' },
  muted: { color: colors.muted, fontSize: 13 },
});
