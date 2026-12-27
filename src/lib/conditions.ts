/** What a condition looks like, for drawing it. */
export type Sky = {
  /** The sun, or the moon at night. */
  sun?: boolean;
  cloud?: boolean;
  falling?: 'rain' | 'snow' | 'mixed' | 'hail';
  lightning?: boolean;
  fog?: boolean;
};
type Condition = { label: string; sky: Sky };

const CLEAR: Sky = { sun: true };
const PARTLY: Sky = { sun: true, cloud: true };
const CLOUDY: Sky = { cloud: true };
const FOG: Sky = { cloud: true, fog: true };
const RAIN: Sky = { cloud: true, falling: 'rain' };
const SNOW: Sky = { cloud: true, falling: 'snow' };
const MIXED: Sky = { cloud: true, falling: 'mixed' };
const STORM: Sky = { cloud: true, falling: 'rain', lightning: true };
const HAIL: Sky = { cloud: true, falling: 'hail', lightning: true };

/** WMO weather codes used by Open-Meteo. */
const CONDITIONS: Record<number, Condition> = {
  0: { label: 'Clear sky', sky: CLEAR },
  1: { label: 'Mostly clear', sky: CLEAR },
  2: { label: 'Partly cloudy', sky: PARTLY },
  3: { label: 'Overcast', sky: CLOUDY },
  45: { label: 'Fog', sky: FOG },
  48: { label: 'Freezing fog', sky: FOG },
  51: { label: 'Light drizzle', sky: RAIN },
  53: { label: 'Drizzle', sky: RAIN },
  55: { label: 'Heavy drizzle', sky: RAIN },
  56: { label: 'Light freezing drizzle', sky: MIXED },
  57: { label: 'Freezing drizzle', sky: MIXED },
  61: { label: 'Light rain', sky: RAIN },
  63: { label: 'Rain', sky: RAIN },
  65: { label: 'Heavy rain', sky: RAIN },
  66: { label: 'Light freezing rain', sky: MIXED },
  67: { label: 'Freezing rain', sky: MIXED },
  71: { label: 'Light snow', sky: SNOW },
  73: { label: 'Snow', sky: SNOW },
  75: { label: 'Heavy snow', sky: SNOW },
  77: { label: 'Snow grains', sky: SNOW },
  80: { label: 'Light showers', sky: RAIN },
  81: { label: 'Showers', sky: RAIN },
  82: { label: 'Violent showers', sky: RAIN },
  85: { label: 'Light snow showers', sky: SNOW },
  86: { label: 'Snow showers', sky: SNOW },
  95: { label: 'Thunderstorm', sky: STORM },
  96: { label: 'Thunderstorm with hail', sky: HAIL },
  99: { label: 'Thunderstorm with heavy hail', sky: HAIL },
};

export const condition = (code: number): Condition =>
  CONDITIONS[code] ?? { label: 'Unknown', sky: CLOUDY };
