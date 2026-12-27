import { useMemo } from 'react';
import { SectionList } from 'react-native';

import { Band } from '../../components/band';
import { ForecastRow } from '../../components/forecast-row';
import { ProblemCard } from '../../components/problem-card';
import { PullToRefresh } from '../../components/pull-to-refresh';
import { usePreferences } from '../../context/preferences';
import { useWeather } from '../../context/weather';
import { clockHour, monthDay, weekday } from '../../lib/time';
import { rain, temperature } from '../../lib/units';
import { groupByDay } from '../../lib/weather';

export default function Hourly() {
  const { forecast } = useWeather();
  const { clockFormat } = usePreferences();
  const sections = useMemo(() => groupByDay(forecast?.hours ?? []), [forecast]);
  const today = forecast?.days[0].date;

  return (
    <SectionList
      sections={sections}
      keyExtractor={(hour) => hour.time}
      stickySectionHeadersEnabled
      refreshControl={<PullToRefresh />}
      ListHeaderComponent={<ProblemCard inset />}
      renderSectionHeader={({ section: { date } }) => (
        <Band title={date === today ? 'Today' : weekday(date)} note={monthDay(date)} />
      )}
      renderItem={({ item: hour }) => (
        <ForecastRow
          title={hour.time === forecast?.hours[0].time ? 'Now' : clockHour(hour.time, clockFormat)}
          code={hour.code}
          isDay={hour.isDay}
          chance={hour.chance}
          main={temperature(hour.temperature)}
          amount={hour.precipitation ? rain(hour.precipitation) : null}
        />
      )}
    />
  );
}
