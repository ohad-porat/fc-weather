import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DualText } from '../../components/dual-text';
import { ProblemCard } from '../../components/problem-card';
import { usePreferences } from '../../context/preferences';
import { useWeather } from '../../context/weather';
import { condition } from '../../lib/conditions';
import { percent } from '../../lib/percent';
import { clock } from '../../lib/time';
import * as units from '../../lib/units';
import type { Forecast } from '../../lib/weather';
import { colors } from '../../theme';

export default function Today() {
  const { forecast, problem, refreshing, refresh } = useWeather();
  return (
    <ScrollView
      contentContainerStyle={styles.page}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
    >
      <ProblemCard />
      {forecast ? (
        <Weather forecast={forecast} />
      ) : (
        !problem && <ActivityIndicator size="large" color={colors.navy} style={styles.loading} />
      )}
    </ScrollView>
  );
}

function Weather({ forecast: { current, hours, days } }: { forecast: Forecast }) {
  const { clockFormat } = usePreferences();
  const { label, icon } = condition(current.code, current.isDay);
  const today = days[0];
  const sunrise = clock(today.sunrise, clockFormat);
  const sunset = clock(today.sunset, clockFormat);
  const dual = (value: number | null, format: (value: number) => units.Dual) =>
    value === null ? '–' : <DualText value={format(value)} />;

  return (
    <>
      <View style={styles.now}>
        <MaterialCommunityIcons name={icon} size={96} color={colors.gold} />
        <DualText value={units.temperature(current.temperature)} size={46} />
        <Text style={styles.label}>{label}</Text>
        <View style={styles.range}>
          <Text style={styles.muted}>High</Text>
          <DualText value={units.temperature(today.high)} />
          <Text style={[styles.muted, styles.low]}>Low</Text>
          <DualText value={units.temperature(today.low)} />
        </View>
      </View>

      <View style={styles.details}>
        <Detail title="Feels like">{dual(current.feelsLike, units.temperature)}</Detail>
        <Detail title="Humidity">{percent(current.humidity)}</Detail>
        <Detail
          title={
            current.windDirection === null ? 'Wind' : `Wind from ${units.compass(current.windDirection)}`
          }
        >
          {dual(current.wind, units.speed)}
        </Detail>
        <Detail title="Gusts">{dual(current.gusts, units.speed)}</Detail>
        <Detail title="Chance of precipitation">{percent(hours[0]?.chance ?? null)}</Detail>
        <Detail title="Precipitation today">{dual(today.precipitation, units.rain)}</Detail>
        {today.snow ? <Detail title="Snow today">{dual(today.snow, units.snow)}</Detail> : null}
        <Detail title="Visibility">{dual(current.visibility, units.distance)}</Detail>
        <Detail title="UV index (max)">{today.uv === null ? '–' : today.uv.toFixed(0)}</Detail>
        <Detail title="Sunrise and sunset">
          <View style={styles.sun}>
            <Text accessibilityLabel={`Sunrise ${sunrise}`} style={styles.value}>
              ↑ {sunrise}
            </Text>
            <Text accessibilityLabel={`Sunset ${sunset}`} style={styles.value}>
              ↓ {sunset}
            </Text>
          </View>
        </Detail>
      </View>
    </>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.muted}>{title}</Text>
      {typeof children === 'string' ? <Text style={styles.value}>{children}</Text> : children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, flexGrow: 1 },
  loading: { marginTop: 120 },
  now: { alignItems: 'center', gap: 6 },
  label: { color: colors.muted, fontSize: 18 },
  range: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 6, marginTop: 4 },
  low: { marginLeft: 14 },
  muted: { color: colors.muted, fontSize: 13 },
  value: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  details: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 18, marginTop: 32 },
  // Wraps between the two times, never inside one.
  sun: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8 },
  // Tiles pair up, and a leftover last one stretches across the row.
  detail: { flexBasis: '50%', flexGrow: 1, gap: 2 },
});
