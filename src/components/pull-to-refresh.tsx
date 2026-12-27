import { RefreshControl, type RefreshControlProps } from 'react-native';

import { useWeather } from '../context/weather';
import { useTheme } from '../theme';

/** Lists pass their own props down, and the control must hand them on. */
export function PullToRefresh(props: Partial<RefreshControlProps>) {
  const { refreshing, refresh } = useWeather();
  const { text, background } = useTheme();
  return (
    <RefreshControl
      {...props}
      refreshing={refreshing}
      onRefresh={refresh}
      colors={[text]}
      progressBackgroundColor={background}
    />
  );
}
