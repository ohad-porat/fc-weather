import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link, Stack } from 'expo-router';
import type { ReactNode } from 'react';
import {
  ActivityIndicator, FlatList, Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DualText } from '../components/dual-text';
import { condition } from '../lib/conditions';
import { clock, weekday } from '../lib/time';
import * as units from '../lib/units';
import type { Day, Forecast, Hour } from '../lib/weather';
import { colors } from '../theme';
import { useOrdered } from '../unit-order';
import { type Problem, useWeather } from '../use-weather';

const percent = (value: number | null) => (value === null ? '–' : `${Math.round(value)}%`);

export default function Home() {
  const { snapshot, problem, refreshing, refresh } = useWeather();
  const insets = useSafeAreaInsets();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/settings" asChild>
              <Pressable accessibilityLabel="Settings" accessibilityRole="button" hitSlop={12}>
                <MaterialCommunityIcons name="cog-outline" size={24} color={colors.navy} />
              </Pressable>
            </Link>
          ),
        }}
      />
      <ScrollView
        contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        {problem && (
          <ProblemCard
            problem={problem}
            savedAt={snapshot?.forecast.current.time}
            onRetry={refresh}
          />
        )}
        {snapshot ? (
          <Weather forecast={snapshot.forecast} place={snapshot.place} />
        ) : (
          !problem && <ActivityIndicator size="large" color={colors.navy} style={styles.loading} />
        )}
      </ScrollView>
    </>
  );
}

function ProblemCard({
  problem, savedAt, onRetry,
}: { problem: Problem; savedAt?: string; onRetry: () => void }) {
  const ordered = useOrdered();
  const denied = problem === 'location-denied';
  return (
    <View style={styles.problem}>
      <Text style={styles.problemText}>
        {denied
          ? 'FC Weather needs your location to show local weather.'
          : "Couldn't update the weather. Check your connection and location."}
        {savedAt && ` Showing ${weekday(savedAt)}, ${ordered(clock(savedAt)).join(' / ')}.`}
      </Text>
      <View style={styles.problemActions}>
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
        {denied && (
          <Pressable
            accessibilityRole="button"
            onPress={() => Linking.openSettings()}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Open phone settings</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function Weather({ forecast, place }: { forecast: Forecast; place: string | null }) {
  const { current, hours, days } = forecast;
  const { label, icon } = condition(current.code, current.isDay);
  const today = days[0];

  return (
    <>
      <View style={styles.now}>
        <Text style={styles.place}>{place ?? 'Current location'}</Text>
        <MaterialCommunityIcons name={icon} size={88} color={colors.gold} />
        <DualText value={units.temperature(current.temperature)} size={48} gap={28} />
        <Text style={styles.label}>{label}</Text>
      </View>

      <Section title="Details">
        <View style={styles.details}>
          <Detail title="Feels like" value={units.temperature(current.feelsLike)} />
          <Detail
            title={
              current.windDirection === null ? 'Wind' : `Wind from ${units.compass(current.windDirection)}`
            }
            value={current.wind === null ? null : units.speed(current.wind)}
          />
          <Detail title="Gusts" value={current.gusts === null ? null : units.speed(current.gusts)} />
          <Detail title="Humidity" value={percent(current.humidity)} />
          <Detail title="Chance of precipitation" value={percent(hours[0]?.chance ?? null)} />
          <Detail
            title="Precipitation today"
            value={today.precipitation === null ? null : units.rain(today.precipitation)}
          />
          {today.snow ? <Detail title="Snow today" value={units.snow(today.snow)} /> : null}
          <Detail
            title="Visibility"
            value={current.visibility === null ? null : units.distance(current.visibility)}
          />
          <Detail
            title="Pressure"
            value={current.pressure === null ? null : units.pressure(current.pressure)}
          />
          <Detail title="UV index (max)" value={today.uv === null ? null : today.uv.toFixed(0)} />
          <Detail title="Sunrise" value={clock(today.sunrise)} />
          <Detail title="Sunset" value={clock(today.sunset)} />
        </View>
      </Section>

      <Section title="Hourly">
        <FlatList
          horizontal
          data={hours}
          keyExtractor={(hour) => hour.time}
          renderItem={({ item, index }) => <HourTile hour={item} first={index === 0} />}
          showsHorizontalScrollIndicator={false}
        />
      </Section>

      <Section title="Daily">
        {days.map((day, index) => (
          <DayRow key={day.date} day={day} name={index === 0 ? 'Today' : weekday(day.date)} />
        ))}
      </Section>
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Detail({ title, value }: { title: string; value: units.Dual | string | null }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.muted}>{title}</Text>
      {value === null || typeof value === 'string' ? (
        <Text style={styles.value}>{value ?? '–'}</Text>
      ) : (
        <DualText value={value} />
      )}
    </View>
  );
}

function HourTile({ hour, first }: { hour: Hour; first: boolean }) {
  const { label, icon } = condition(hour.code, hour.isDay);
  const midnight = hour.time.endsWith('T00:00');
  return (
    <View style={styles.hour}>
      <Text style={styles.hourDay}>
        {first ? 'Now' : midnight ? weekday(hour.time).slice(0, 3) : ' '}
      </Text>
      <DualText value={clock(hour.time)} size={12} stacked style={styles.hourTime} />
      <MaterialCommunityIcons accessibilityLabel={label} name={icon} size={30} color={colors.gold} />
      <DualText value={units.temperature(hour.temperature)} stacked />
      <Text style={styles.muted}>{percent(hour.chance)}</Text>
      {hour.rain ? <DualText value={units.rain(hour.rain)} size={11} stacked /> : null}
    </View>
  );
}

function DayRow({ day, name }: { day: Day; name: string }) {
  const { label, icon } = condition(day.code);
  return (
    <View style={styles.day}>
      <View style={styles.dayName}>
        <Text style={styles.value}>{name}</Text>
        <Text style={styles.muted}>{percent(day.chance)}</Text>
      </View>
      <MaterialCommunityIcons accessibilityLabel={label} name={icon} size={30} color={colors.gold} />
      <View style={styles.dayTemperature}>
        <Text style={styles.muted}>High</Text>
        <DualText value={units.temperature(day.high)} stacked />
      </View>
      <View style={styles.dayTemperature}>
        <Text style={styles.muted}>Low</Text>
        <DualText value={units.temperature(day.low)} stacked />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, flexGrow: 1 },
  loading: { marginTop: 120 },
  now: { alignItems: 'center', gap: 6 },
  place: { color: colors.navy, fontSize: 22, fontWeight: '600' },
  label: { color: colors.muted, fontSize: 18 },
  section: { marginTop: 28 },
  heading: { color: colors.navy, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  muted: { color: colors.muted, fontSize: 13 },
  value: { color: colors.navy, fontSize: 16, fontWeight: '600' },
  details: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  detail: { width: '50%', paddingRight: 8, gap: 2 },
  hour: { width: 72, alignItems: 'center', gap: 6 },
  hourDay: { color: colors.navy, fontSize: 13, fontWeight: '700' },
  hourTime: { color: colors.muted },
  day: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dayName: { flex: 1 },
  dayTemperature: { width: 80, alignItems: 'center' },
  problem: {
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 12,
    padding: 14,
    gap: 12,
    marginBottom: 20,
  },
  problemText: { color: colors.navy, fontSize: 15, lineHeight: 21 },
  problemActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  button: {
    backgroundColor: colors.navy,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  buttonText: { color: '#ffffff', fontSize: 15, fontWeight: '600' },
});
