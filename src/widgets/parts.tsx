import type { ReactElement, ReactNode } from 'react';
import { Children } from 'react';
import {
  type ColorProp,
  FlexWidget,
  type FlexWidgetStyle,
  OverlapWidget,
  SvgWidget,
  TextWidget,
} from 'react-native-android-widget';

import { drawIcon } from '../components/weather-art';
import type { Theme } from '../theme';
import type { Content, Pair } from './content';
import { svgString } from './svg-string';

// Widgets are drawn by Android itself, from a few basic boxes. They cannot use hooks,
// React Native components, or anything that uses those.

export const FILL = { width: 'match_parent', height: 'match_parent' } as const;

// Fonts come with empty space above capitals and below the baseline, a lot of it in
// Saira. As fractions of the font size, from the font files.
const SPACE = {
  Saira_600SemiBold: { above: 0.481, below: 0.408 },
  Saira_700Bold: { above: 0.476, below: 0.419 },
  SairaCondensed_700Bold: { above: 0.423, below: 0.396 },
  Figtree_600SemiBold: { above: 0.237, below: 0.22 },
  Figtree_700Bold: { above: 0.249, below: 0.22 },
};
/** What we keep of it, the same on both sides: enough for the tail of a "y". */
const KEPT = 0.22;

type TextProps = {
  children: string;
  size: number;
  color: string;
  font: string;
  /** Cuts a text that is too long short, instead of letting it run on. */
  fit?: boolean;
  align?: 'left' | 'center' | 'right';
};

/** One line of text, with its capitals exactly in the middle of the space it takes up. */
export function Text({ children, size, color, font, fit = false, align = 'left' }: TextProps) {
  const { above, below } = SPACE[font as keyof typeof SPACE];
  const width = fit ? 'match_parent' : 'wrap_content';
  return (
    // Without this box around it, a row would line texts up by their baselines.
    <FlexWidget style={{ width }}>
      <TextWidget
        text={children}
        maxLines={1}
        {...(fit ? { truncate: 'END' } : {})}
        // Everything is sized to fit the widget, so larger text would only be cut off.
        allowFontScaling={false}
        style={{
          width,
          fontFamily: font,
          fontSize: size,
          color: color as ColorProp,
          textAlign: align,
          marginTop: (KEPT - above) * size,
          marginBottom: (KEPT - below) * size,
        }}
      />
    </FlexWidget>
  );
}

type BoxProps = Omit<FlexWidgetStyle, 'backgroundColor' | 'flexGap'> & {
  children?: ReactNode;
  background?: string;
  gap?: number;
};

const box = (direction: 'row' | 'column') =>
  function Box({ children, background, gap = 0, ...style }: BoxProps) {
    const items = Children.toArray(children) as ReactElement[];
    return (
      <FlexWidget
        style={{
          flexDirection: direction,
          ...style,
          ...(background ? { backgroundColor: background as ColorProp } : {}),
        }}
      >
        {items.flatMap((item, i) =>
          i && gap ? [<FlexWidget key={i} style={{ width: gap, height: gap }} />, item] : [item],
        )}
      </FlexWidget>
    );
  };
export const Row = box('row');
export const Column = box('column');

/** Equal shares of a row or a column, whatever is inside. */
export const SHARE_WIDTH = { flex: 1, width: 0 } as const;
export const SHARE_HEIGHT = { flex: 1, height: 0 } as const;
export const CENTER = { alignItems: 'center', justifyContent: 'center' } as const;

/** Matchday's shirt stripes behind some content. Halves gets a plain color. */
export function Header({
  theme,
  plain,
  stripes,
  height,
  width,
  children,
}: {
  theme: Theme;
  /** The color without stripes. */
  plain: string;
  stripes: number;
  height: number | 'match_parent';
  width: number | 'match_parent';
  children: ReactNode;
}) {
  if (!theme.stripe) {
    return (
      <Row width={width} height={height} background={plain}>
        {children}
      </Row>
    );
  }
  return (
    <OverlapWidget style={{ width, height, backgroundColor: theme.header as ColorProp }}>
      <Row {...FILL}>
        {Array.from({ length: stripes }, (_, i) => (
          <Row
            key={i}
            {...SHARE_WIDTH}
            height="match_parent"
            {...(i % 2 ? { background: theme.stripe! } : {})}
          />
        ))}
      </Row>
      {children}
    </OverlapWidget>
  );
}

/** A big temperature such as "41°F", with the unit raised beside the number. */
export function Degrees({
  value,
  size,
  color,
  theme,
}: {
  value: string;
  size: number;
  color: string;
  theme: Theme;
}) {
  const [number, unit] = value.split('°');
  const font = theme.fonts.number;
  return (
    <Row gap={size * 0.04}>
      <Text size={size} color={color} font={font}>
        {number}
      </Text>
      <Column marginTop={KEPT * size * 0.5}>
        <Text size={size * 0.5} color={color} font={font}>{`°${unit}`}</Text>
      </Column>
    </Row>
  );
}

export function Icon({
  theme,
  code,
  isDay,
  size,
}: {
  theme: Theme;
  code: number;
  isDay: boolean;
  size: number;
}) {
  return (
    <SvgWidget
      svg={svgString(drawIcon(theme, code, isDay, 24))}
      style={{ width: size, height: size }}
    />
  );
}

export type WidgetProps = { theme: Theme; content: Content; width: number; height: number };

const GOLD = '#ffbb42';
/** A tint that sets a header apart from the two halves under it. */
export const strip = (theme: Theme) => (theme.isDark ? '#1c4377' : '#dfe7f1');
export const small = (theme: Theme) => theme.fonts.semibold;

// Phones give widgets different sizes, so each is designed at one size and scaled to fit.
export const scaleFor = (
  { width, height }: WidgetProps,
  designWidth: number,
  designHeight: number,
) => Math.min(width / designWidth, height / designHeight);

/** Both numbers get the size that fits the longer one, such as "-13" or "104". */
export const isLong = (values: Pair) => values.some((value) => value.split('°')[0].length > 2);

/** The rounded shape of every widget. Tapping anywhere opens the app. */
export function Card({
  background,
  radius,
  label,
  children,
}: {
  background: string;
  radius: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      accessibilityLabel={label}
      style={{
        ...FILL,
        backgroundColor: background as ColorProp,
        borderRadius: radius,
        overflow: 'hidden',
      }}
    >
      {children}
    </FlexWidget>
  );
}

const REFRESH_ICON = (color: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M22 4v6h-6"/><path d="M20 15a8.5 8.5 0 1 1-2-9l4 4"/></svg>`;

/** What a tap on `Refreshes` sends to the background task. */
export const REFRESH = 'REFRESH';

/** Tapping anything in here downloads the weather again, instead of opening the app. */
export function Refreshes({ updated, children, ...style }: BoxProps & { updated: string }) {
  return (
    <FlexWidget
      clickAction={REFRESH}
      accessibilityLabel={`Updated ${updated}. Refresh`}
      style={style as FlexWidgetStyle}
    >
      {children}
    </FlexWidget>
  );
}

/** When the weather was updated, with a refresh arrow. */
export function Updated({
  updated,
  size,
  color,
  theme,
}: {
  updated: string;
  size: number;
  color: string;
  theme: Theme;
}) {
  return (
    <Row alignItems="center" gap={size * 0.3}>
      <SvgWidget svg={REFRESH_ICON(color)} style={{ width: size * 0.9, height: size * 0.9 }} />
      <Text size={size} color={color} font={small(theme)}>
        {updated}
      </Text>
    </Row>
  );
}

export const spoken = ({ place, label, temperature }: Content) =>
  `${place}: ${temperature.join(', ')}, ${label}`;

export const Divider = ({ width, height }: { width: number; height: number }) => (
  <Row width={width} height={height} background={GOLD} />
);

/** Shown while there is nothing else to show. */
export function Empty({ theme, lines }: { theme: Theme; lines: string[] }) {
  return (
    <Card background={theme.first} radius={20} label={lines.join(' ')}>
      <Column {...FILL} {...CENTER} gap={2}>
        {lines.map((line) => (
          <Text key={line} size={14} color={theme.onFirst} font={small(theme)}>
            {line}
          </Text>
        ))}
      </Column>
    </Card>
  );
}
