import { useColorScheme } from 'react-native';

import { usePreferences } from './context/preferences';

export type Design = 'matchday' | 'halves';
export type Appearance = 'system' | 'light' | 'dark';

const NAVY = '#002651';
const GOLD = '#ffbb42';

// Each family name is the name of a font file listed in app.json.
const FONTS = {
  matchday: {
    regular: 'Saira_400Regular',
    semibold: 'Saira_600SemiBold',
    bold: 'Saira_700Bold',
    number: 'SairaCondensed_700Bold',
  },
  halves: {
    regular: 'Figtree_400Regular',
    semibold: 'Figtree_600SemiBold',
    bold: 'Figtree_700Bold',
    number: 'Figtree_700Bold',
  },
};

const LIGHT = {
  isDark: false,
  background: '#ffffff',
  text: NAVY,
  muted: '#56657a',
  line: '#dfe4ea',
  /** Filled buttons. */
  button: NAVY,
  onButton: '#ffffff',
  /** Day headers in the lists. */
  band: NAVY,
  onBand: '#ffffff',
  /** Small weather icons. */
  sun: '#e09a16',
  cloud: '#a9b8ca',
  rain: '#3f7fc4',
};

const DARK: typeof LIGHT = {
  isDark: true,
  background: '#071426',
  text: '#f2f6fb',
  muted: '#a3b5ce',
  line: '#1d3252',
  button: GOLD,
  onButton: NAVY,
  band: '#12305a',
  onBand: '#ffffff',
  sun: GOLD,
  cloud: '#c4d1e2',
  rain: '#7db4f0',
};

/** What sits behind the header, and the two places the big temperatures are written. */
type Hero = {
  header: string;
  onHeader: string;
  /** Matchday: lighter and darker header stripes. Halves: plain header. */
  stripe: string | null;
  bandMuted: string;
  /** Matchday: both on the scoreboard. Halves: the top and bottom half. */
  first: string;
  onFirst: string;
  second: string;
  onSecond: string;
};

const make = (
  design: Design,
  base: typeof LIGHT,
  hero: Hero,
  changes: Partial<typeof LIGHT> = {},
) => ({
  design,
  fonts: FONTS[design],
  ...base,
  ...hero,
  ...changes,
});
export type Theme = ReturnType<typeof make>;

const THEMES: Record<Design, Record<'light' | 'dark', Theme>> = {
  matchday: {
    light: make('matchday', LIGHT, {
      header: GOLD,
      onHeader: NAVY,
      stripe: '#f5ab25',
      bandMuted: '#ffd58a',
      first: NAVY,
      onFirst: '#ffffff',
      second: NAVY,
      onSecond: '#ffffff',
    }),
    dark: make(
      'matchday',
      DARK,
      {
        header: '#0b356b',
        onHeader: '#ffffff',
        stripe: '#0e3f7d',
        bandMuted: '#ffd58a',
        first: '#041226',
        onFirst: GOLD,
        second: '#041226',
        onSecond: GOLD,
      },
      { background: '#071a35', band: '#0b356b' },
    ),
  },
  halves: {
    light: make('halves', LIGHT, {
      header: '#ffffff',
      onHeader: NAVY,
      stripe: null,
      bandMuted: '#c9d4e3',
      first: '#ffffff',
      onFirst: NAVY,
      second: NAVY,
      onSecond: '#ffffff',
    }),
    dark: make('halves', DARK, {
      header: '#12305a',
      onHeader: '#ffffff',
      stripe: null,
      bandMuted: '#c9d4e3',
      first: '#12305a',
      onFirst: '#ffffff',
      second: '#071426',
      onSecond: '#ffffff',
    }),
  },
};

export const themeFor = (design: Design, isDark: boolean): Theme =>
  THEMES[design][isDark ? 'dark' : 'light'];

export function useTheme(): Theme {
  const { design, appearance } = usePreferences();
  const system = useColorScheme();
  return themeFor(design, (appearance === 'system' ? system : appearance) === 'dark');
}

/** Makes a hook for styles that depend on the theme, building them once per theme. */
export function themed<Styles>(build: (theme: Theme) => Styles) {
  const built = new Map<Theme, Styles>();
  return () => {
    const theme = useTheme();
    const styles = built.get(theme) ?? build(theme);
    built.set(theme, styles);
    return styles;
  };
}
