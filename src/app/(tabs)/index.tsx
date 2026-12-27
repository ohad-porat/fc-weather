import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

import { ProblemCard } from '../../components/problem-card';
import { PullToRefresh } from '../../components/pull-to-refresh';
import { TodayDetails } from '../../components/today-details';
import { TodayHero } from '../../components/today-hero';
import { useWeather } from '../../context/weather';
import { useTheme } from '../../theme';

export default function Today() {
  const { forecast, problem } = useWeather();
  const { text } = useTheme();
  return (
    <ScrollView refreshControl={<PullToRefresh />}>
      {forecast && <TodayHero forecast={forecast} />}
      <View style={styles.page}>
        <ProblemCard />
        {forecast ? (
          <TodayDetails forecast={forecast} />
        ) : (
          !problem && <ActivityIndicator size="large" color={text} style={styles.loading} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 },
  loading: { marginTop: 120 },
});
