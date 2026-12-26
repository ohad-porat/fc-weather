/** A measurement formatted in both systems. The API always gives us metric. */
export type Dual = { imperial: string; metric: string };

/** Rounds without ever producing "-0". */
const fixed = (value: number, digits = 0) => {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? text.replace('-', '') : text;
};

// Each unit is converted from the exact value and rounded last. Rounding
// Celsius before converting would make Fahrenheit up to 2 degrees wrong.
export const temperature = (celsius: number): Dual => ({
  imperial: `${fixed(celsius * 1.8 + 32)}°F`,
  metric: `${fixed(celsius)}°C`,
});

export const speed = (kmh: number): Dual => ({
  imperial: `${fixed(kmh / 1.609344)} mph`,
  metric: `${fixed(kmh)} km/h`,
});

export const rain = (mm: number): Dual => ({
  imperial: `${fixed(mm / 25.4, 2)} in`,
  metric: `${fixed(mm, 1)} mm`,
});

export const snow = (cm: number): Dual => ({
  imperial: `${fixed(cm / 2.54, 1)} in`,
  metric: `${fixed(cm, 1)} cm`,
});

export const distance = (meters: number): Dual => ({
  imperial: `${fixed(meters / 1609.344)} mi`,
  metric: `${fixed(meters / 1000)} km`,
});

export const pressure = (hPa: number): Dual => ({
  imperial: `${fixed(hPa / 33.8639, 2)} inHg`,
  metric: `${fixed(hPa)} hPa`,
});

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass = (degrees: number) => COMPASS[Math.round(degrees / 45) % 8];
