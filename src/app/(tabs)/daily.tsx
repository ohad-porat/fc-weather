import { FlatList } from 'react-native';

import { Band } from '../../components/band';
import { ForecastRow } from '../../components/forecast-row';
import { ProblemCard } from '../../components/problem-card';
import { PullToRefresh } from '../../components/pull-to-refresh';
import { useWeather } from '../../context/weather';
import { monthDay, weekday } from '../../lib/time';
import { type Dual, rain, snow, temperature } from '../../lib/units';
import type { Day } from '../../lib/weather';

const amount = (day: Day): Dual | null => {
  if (day.snow) return snow(day.snow);
  return day.precipitation ? rain(day.precipitation) : null;
};

export default function Daily() {
  const { forecast } = useWeather();
  return (
    <FlatList
      data={forecast?.days}
      keyExtractor={(day) => day.date}
      refreshControl={<PullToRefresh />}
      ListHeaderComponent={
        <>
          <ProblemCard inset />
          {forecast && <Band title={`Next ${forecast.days.length} days`} note="High above low" />}
        </>
      }
      renderItem={({ item: day, index }) => (
        <ForecastRow
          title={index === 0 ? 'Today' : weekday(day.date)}
          subtitle={monthDay(day.date)}
          code={day.code}
          chance={day.chance}
          main={temperature(day.high)}
          low={temperature(day.low)}
          amount={amount(day)}
        />
      )}
    />
  );
}
