import { useMemo } from 'react';
import { RefreshControl, SectionList, StyleSheet, Text, View } from 'react-native';

import { DualText } from '../../components/dual-text';
import { ForecastRow } from '../../components/forecast-row';
import { ProblemCard } from '../../components/problem-card';
import { usePreferences } from '../../context/preferences';
import { useWeather } from '../../context/weather';
import { clockHour, monthDay, weekday } from '../../lib/time';
import { rain, temperature } from '../../lib/units';
import { groupByDay } from '../../lib/weather';
import { colors } from '../../theme';

export default function Hourly() {
  const { forecast, refreshing, refresh } = useWeather();
  const { clockFormat } = usePreferences();
  const sections = useMemo(() => groupByDay(forecast?.hours ?? []), [forecast]);
  const today = forecast?.days[0].date;

  return (
    <SectionList
      sections={sections}
      keyExtractor={(hour) => hour.time}
      stickySectionHeadersEnabled
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={styles.problem}>
          <ProblemCard />
        </View>
      }
      renderSectionHeader={({ section: { date } }) => (
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.day}>
            {date === today ? 'Today' : weekday(date)}
          </Text>
          <Text style={styles.date}>{monthDay(date)}</Text>
        </View>
      )}
      renderItem={({ item: hour }) => (
        <ForecastRow
          title={hour.time === forecast?.hours[0].time ? 'Now' : clockHour(hour.time, clockFormat)}
          code={hour.code}
          isDay={hour.isDay}
          chance={hour.chance}
          amount={hour.precipitation ? rain(hour.precipitation) : null}
        >
          <DualText value={temperature(hour.temperature)} />
        </ForecastRow>
      )}
    />
  );
}

const styles = StyleSheet.create({
  problem: { paddingHorizontal: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.navy,
  },
  day: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  date: { color: colors.border, fontSize: 14 },
});
