import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type Condition = { label: string; icon: IconName; nightIcon?: IconName };

const CLEAR_NIGHT = 'weather-night';
const CLOUDY_NIGHT = 'weather-night-partly-cloudy';

/** WMO weather codes used by Open-Meteo. */
const CONDITIONS: Record<number, Condition> = {
  0: { label: 'Clear sky', icon: 'weather-sunny', nightIcon: CLEAR_NIGHT },
  1: { label: 'Mostly clear', icon: 'weather-sunny', nightIcon: CLEAR_NIGHT },
  2: { label: 'Partly cloudy', icon: 'weather-partly-cloudy', nightIcon: CLOUDY_NIGHT },
  3: { label: 'Overcast', icon: 'weather-cloudy' },
  45: { label: 'Fog', icon: 'weather-fog' },
  48: { label: 'Freezing fog', icon: 'weather-fog' },
  51: { label: 'Light drizzle', icon: 'weather-rainy' },
  53: { label: 'Drizzle', icon: 'weather-rainy' },
  55: { label: 'Heavy drizzle', icon: 'weather-rainy' },
  56: { label: 'Light freezing drizzle', icon: 'weather-snowy-rainy' },
  57: { label: 'Freezing drizzle', icon: 'weather-snowy-rainy' },
  61: { label: 'Light rain', icon: 'weather-rainy' },
  63: { label: 'Rain', icon: 'weather-rainy' },
  65: { label: 'Heavy rain', icon: 'weather-pouring' },
  66: { label: 'Light freezing rain', icon: 'weather-snowy-rainy' },
  67: { label: 'Freezing rain', icon: 'weather-snowy-rainy' },
  71: { label: 'Light snow', icon: 'weather-snowy' },
  73: { label: 'Snow', icon: 'weather-snowy' },
  75: { label: 'Heavy snow', icon: 'weather-snowy-heavy' },
  77: { label: 'Snow grains', icon: 'weather-snowy' },
  80: { label: 'Light showers', icon: 'weather-rainy' },
  81: { label: 'Showers', icon: 'weather-pouring' },
  82: { label: 'Violent showers', icon: 'weather-pouring' },
  85: { label: 'Light snow showers', icon: 'weather-snowy' },
  86: { label: 'Snow showers', icon: 'weather-snowy-heavy' },
  95: { label: 'Thunderstorm', icon: 'weather-lightning-rainy' },
  96: { label: 'Thunderstorm with hail', icon: 'weather-hail' },
  99: { label: 'Thunderstorm with heavy hail', icon: 'weather-hail' },
};

export const condition = (code: number, isDay = true): { label: string; icon: IconName } => {
  const { label, icon, nightIcon } = CONDITIONS[code] ?? {
    label: 'Unknown',
    icon: 'weather-cloudy-alert' as const,
  };
  return { label, icon: isDay ? icon : (nightIcon ?? icon) };
};
