const CURRENT = [
  'temperature_2m', 'apparent_temperature', 'relative_humidity_2m', 'is_day', 'weather_code',
  'wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m', 'pressure_msl', 'visibility',
] as const;
const HOURLY = [
  'temperature_2m', 'weather_code', 'is_day', 'precipitation_probability', 'precipitation',
] as const;
const DAILY = [
  'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max',
  'precipitation_sum', 'snowfall_sum', 'uv_index_max', 'sunrise', 'sunset',
] as const;

// Models do not cover every field everywhere, so secondary values may be null.
type Maybe = number | null;

export type ApiResponse = {
  current: { time: string } & Record<(typeof CURRENT)[number], number>;
  hourly: { time: string[] } & Record<(typeof HOURLY)[number], number[]>;
  daily: { time: string[]; sunrise: string[]; sunset: string[] } & Record<
    Exclude<(typeof DAILY)[number], 'sunrise' | 'sunset'>,
    number[]
  >;
};

export type Hour = {
  time: string;
  temperature: number;
  code: number;
  isDay: boolean;
  chance: Maybe;
  rain: Maybe;
};

export type Day = {
  date: string;
  code: number;
  high: number;
  low: number;
  chance: Maybe;
  precipitation: Maybe;
  snow: Maybe;
  uv: Maybe;
  sunrise: string;
  sunset: string;
};

export type Forecast = {
  current: {
    time: string;
    temperature: number;
    feelsLike: number;
    humidity: Maybe;
    isDay: boolean;
    code: number;
    wind: Maybe;
    gusts: Maybe;
    windDirection: Maybe;
    pressure: Maybe;
    visibility: Maybe;
  };
  hours: Hour[];
  days: Day[];
};

export type Coordinates = { latitude: number; longitude: number };

export const forecastUrl = ({ latitude, longitude }: Coordinates) =>
  'https://api.open-meteo.com/v1/forecast' +
  // Two decimals is about 1 km: plenty for weather, without sharing an exact position.
  `?latitude=${latitude.toFixed(2)}&longitude=${longitude.toFixed(2)}` +
  `&current=${CURRENT.join(',')}&hourly=${HOURLY.join(',')}&daily=${DAILY.join(',')}` +
  '&timezone=auto&forecast_days=8';

const HOURS_SHOWN = 48;

export const parseForecast = ({ current, hourly, daily }: ApiResponse): Forecast => {
  // Same-format ISO strings sort chronologically, so text comparison is enough.
  const thisHour = `${current.time.slice(0, 13)}:00`;
  const start = Math.max(0, hourly.time.findIndex((time) => time >= thisHour));

  return {
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day === 1,
      code: current.weather_code,
      wind: current.wind_speed_10m,
      gusts: current.wind_gusts_10m,
      windDirection: current.wind_direction_10m,
      pressure: current.pressure_msl,
      visibility: current.visibility,
    },
    hours: hourly.time
      .map((time, i) => ({
        time,
        temperature: hourly.temperature_2m[i],
        code: hourly.weather_code[i],
        isDay: hourly.is_day[i] === 1,
        chance: hourly.precipitation_probability[i],
        rain: hourly.precipitation[i],
      }))
      .slice(start, start + HOURS_SHOWN),
    days: daily.time.map((date, i) => ({
      date,
      code: daily.weather_code[i],
      high: daily.temperature_2m_max[i],
      low: daily.temperature_2m_min[i],
      chance: daily.precipitation_probability_max[i],
      precipitation: daily.precipitation_sum[i],
      snow: daily.snowfall_sum[i],
      uv: daily.uv_index_max[i],
      sunrise: daily.sunrise[i],
      sunset: daily.sunset[i],
    })),
  };
};

const TIMEOUT_MS = 15_000;

export const fetchForecast = async (coordinates: Coordinates): Promise<Forecast> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(forecastUrl(coordinates), { signal: controller.signal });
    if (!response.ok) throw new Error(`Open-Meteo answered ${response.status}`);
    return parseForecast(await response.json());
  } finally {
    clearTimeout(timer);
  }
};
