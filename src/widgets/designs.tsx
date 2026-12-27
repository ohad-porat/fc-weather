import type { ReactNode } from 'react';
import type { ColorProp } from 'react-native-android-widget';
import { FlexWidget, SvgWidget } from 'react-native-android-widget';

import { drawScene, SCENE } from '../components/weather-art';
import type { Theme } from '../theme';
import type { Content, Pair } from './content';
import {
  CENTER,
  Column,
  Degrees,
  FILL,
  Header,
  Icon,
  Row,
  SHARE_HEIGHT,
  SHARE_WIDTH,
  Text,
} from './parts';
import { svgString } from './svg-string';

export type WidgetProps = { theme: Theme; content: Content; width: number; height: number };

const GOLD = '#ffbb42';
/** A tint that sets a header apart from the two halves under it. */
const strip = (theme: Theme) => (theme.isDark ? '#1c4377' : '#dfe7f1');
const small = (theme: Theme) => theme.fonts.semibold;

// Phones give widgets different sizes, so each is designed at one size and scaled to fit.
const scaleFor = ({ width, height }: WidgetProps, designWidth: number, designHeight: number) =>
  Math.min(width / designWidth, height / designHeight);

/** Both numbers get the size that fits the longer one, such as "-13" or "104". */
const isLong = (values: Pair) => values.some((value) => value.split('°')[0].length > 2);

/** The rounded shape of every widget. Tapping anywhere opens the app. */
function Card({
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

const spoken = ({ place, label, temperature }: Content) =>
  `${place}: ${temperature.join(', ')}, ${label}`;

const Divider = ({ width, height }: { width: number; height: number }) => (
  <Row width={width} height={height} background={GOLD} />
);

/** 1×1: the place, and both temperatures next to each other. */
export function SideBySide(props: WidgetProps) {
  const { theme, content } = props;
  const k = scaleFor(props, 76, 96);
  const matchday = theme.design === 'matchday';
  const size = (isLong(content.temperature) ? 23.5 : 34) * (matchday ? 1 : 0.76) * k;

  const side = (value: string, color: string, background: string) => {
    const [number, unit] = value.split('°');
    return (
      <Column {...SHARE_WIDTH} height="match_parent" background={background} {...CENTER}>
        <Text size={size} color={color} font={theme.fonts.number}>
          {number}
        </Text>
        <Text size={13 * k} color={color} font={small(theme)}>{`°${unit}`}</Text>
      </Column>
    );
  };

  return (
    <Card background={theme.second} radius={20 * k} label={spoken(content)}>
      <Header theme={theme} plain={strip(theme)} stripes={6} width="match_parent" height={28 * k}>
        <Column {...FILL} {...CENTER} paddingHorizontal={6 * k}>
          <Text fit align="center" size={12.5 * k} color={theme.onHeader} font={small(theme)}>
            {content.asOf ?? content.place}
          </Text>
        </Column>
      </Header>
      <Row {...SHARE_HEIGHT} width="match_parent" alignItems="center">
        {side(content.temperature[0], theme.onFirst, theme.first)}
        {matchday && <Divider width={1.5 * k} height={38 * k} />}
        {side(content.temperature[1], theme.onSecond, theme.second)}
      </Row>
    </Card>
  );
}

/** 2×2: like the Today screen. */
export function Square(props: WidgetProps) {
  const { theme, content } = props;
  const k = scaleFor(props, 164, 204);
  return (
    <Card
      background={theme.design === 'matchday' ? theme.background : theme.second}
      radius={24 * k}
      label={spoken(content)}
    >
      {theme.design === 'matchday' ? (
        <SquareMatchday theme={theme} content={content} k={k} />
      ) : (
        <SquareHalves theme={theme} content={content} k={k} />
      )}
    </Card>
  );
}

type PartProps = { theme: Theme; content: Content; k: number };

function SquareMatchday({ theme, content, k }: PartProps) {
  const { temperature, high, low, feelsLike, extra } = content;
  const size = (isLong(temperature) ? 34 : 44) * k;
  const sceneHeight = 47 * k;
  const line = (title: string, values: Pair) => (
    <StatLine theme={theme} title={title} values={values} size={11 * k} />
  );
  return (
    <Column {...FILL}>
      <Header theme={theme} plain={theme.header} stripes={10} width="match_parent" height={90 * k}>
        <Column
          {...FILL}
          alignItems="center"
          paddingTop={7 * k}
          paddingHorizontal={12 * k}
          gap={3 * k}
        >
          <Text fit align="center" size={14 * k} color={theme.onHeader} font={small(theme)}>
            {content.asOf ?? content.place}
          </Text>
          <SvgWidget
            svg={svgString(drawScene(theme, content.code, content.isDay))}
            style={{ width: (sceneHeight * SCENE.width) / SCENE.height, height: sceneHeight }}
          />
        </Column>
      </Header>
      <Column width="match_parent" paddingHorizontal={10 * k} marginTop={-14 * k}>
        <Row
          width="match_parent"
          height={60 * k}
          background={theme.first}
          borderRadius={12 * k}
          alignItems="center"
        >
          <Column {...SHARE_WIDTH} {...CENTER}>
            <Degrees value={temperature[0]} size={size} color={theme.onFirst} theme={theme} />
          </Column>
          <Divider width={1.5 * k} height={38 * k} />
          <Column {...SHARE_WIDTH} {...CENTER}>
            <Degrees value={temperature[1]} size={size} color={theme.onSecond} theme={theme} />
          </Column>
        </Row>
      </Column>
      <Column
        {...SHARE_HEIGHT}
        width="match_parent"
        justifyContent="center"
        paddingHorizontal={16 * k}
        paddingBottom={3 * k}
        gap={1.5 * k}
      >
        {line('High', high)}
        {line('Low', low)}
        {line('Feels like', feelsLike)}
        {line(extra.short, extra.values)}
      </Column>
    </Column>
  );
}

function SquareHalves({ theme, content, k }: PartProps) {
  const { place, label, code, isDay, temperature, high, low, feelsLike, extra } = content;
  const half = (index: 0 | 1, title: string, color: string, background: string) => {
    const line = (left: string, right: string) => (
      <Row width="match_parent" justifyContent="space-between">
        <Text size={11 * k} color={color} font={small(theme)}>
          {left}
        </Text>
        <Text size={11 * k} color={color} font={small(theme)}>
          {right}
        </Text>
      </Row>
    );
    return (
      <Column
        {...SHARE_HEIGHT}
        width="match_parent"
        background={background}
        justifyContent="center"
        paddingHorizontal={15 * k}
        gap={1 * k}
      >
        <Text fit size={13.5 * k} color={color} font={small(theme)}>
          {title}
        </Text>
        <Row width="match_parent" alignItems="center" justifyContent="space-between">
          <Degrees value={temperature[index]} size={36 * k} color={color} theme={theme} />
          {index === 0 ? <Icon theme={theme} code={code} isDay={isDay} size={32 * k} /> : <Row />}
        </Row>
        {line(`High ${high[index]}`, `Low ${low[index]}`)}
        {line(`Feels ${feelsLike[index]}`, `${extra.short} ${extra.values[index]}`)}
      </Column>
    );
  };
  return (
    <Column {...FILL}>
      {half(0, place, theme.onFirst, theme.first)}
      {half(1, label, theme.onSecond, theme.second)}
    </Column>
  );
}

/** 4×2: now and the next hours. Made taller, it has room for more detail. */
export function Hours(props: WidgetProps) {
  const { theme, content, width, height } = props;
  const isTall = height / width > 0.76;
  const k = scaleFor(props, 340, isTall ? 312 : 204);
  const Layout = isTall ? HoursTall : theme.design === 'matchday' ? HoursMatchday : HoursHalves;
  return (
    <Card
      background={isTall || theme.design === 'matchday' ? theme.background : theme.second}
      radius={24 * k}
      label={spoken(content)}
    >
      <Layout theme={theme} content={content} k={k} />
    </Card>
  );
}

function HoursMatchday({ theme, content, k }: PartProps) {
  const { feelsLike, extra } = content;
  const fact = (title: string, values: Pair) => (
    <Row gap={6 * k}>
      <Text size={11.5 * k} color={theme.muted} font={small(theme)}>
        {title}
      </Text>
      <Text size={11.5 * k} color={theme.text} font={theme.fonts.bold}>
        {values.join(' / ')}
      </Text>
    </Row>
  );
  return (
    <Column {...FILL}>
      <PlaceHeader theme={theme} content={content} k={k} height={32 * k} />
      <Now theme={theme} content={content} k={k} height={64 * k} size={52 * k} />
      <Row
        width="match_parent"
        height={25 * k}
        alignItems="center"
        justifyContent="space-between"
        paddingHorizontal={18 * k}
      >
        {fact('Feels like', feelsLike)}
        {fact(extra.title, extra.values)}
      </Row>
      <Row width="match_parent" height={1} background={theme.line} />
      <HourColumns theme={theme} content={content} k={k} />
    </Column>
  );
}

function HoursHalves({ theme, content, k }: PartProps) {
  const { place, asOf, temperature, high, low, feelsLike, extra, hours } = content;
  const size = (isLong(temperature) ? 38 : 46) * k;
  const text = (color: string, value: string, textSize = 11.5) => (
    <Text size={textSize * k} color={color} font={small(theme)}>
      {value}
    </Text>
  );
  const side = (index: 0 | 1, color: string) => (
    <Column gap={3 * k}>
      <Degrees value={temperature[index]} size={size} color={color} theme={theme} />
      {text(color, `Feels like ${feelsLike[index]}`)}
    </Column>
  );
  const fact = (title: string, value: string) => (
    <Row width="match_parent" justifyContent="space-between" paddingHorizontal={9 * k}>
      {text(theme.onSecond, title)}
      {text(theme.onSecond, value)}
    </Row>
  );
  const lead = {
    width: 104 * k,
    height: 'match_parent',
    justifyContent: 'center',
    gap: 3 * k,
  } as const;
  const rest = { ...SHARE_WIDTH, height: 'match_parent', alignItems: 'center' } as const;
  const half = { width: 'match_parent', paddingLeft: 18 * k, paddingRight: 8 * k } as const;
  const bold = (color: string, value: string) => (
    <Text size={14.5 * k} color={color} font={theme.fonts.bold}>
      {value}
    </Text>
  );
  return (
    <Column {...FILL}>
      <Row {...half} height={112 * k} background={theme.first}>
        <Column {...lead}>
          <Text fit size={14.5 * k} color={theme.onFirst} font={small(theme)}>
            {asOf ?? place}
          </Text>
          {side(0, theme.onFirst)}
        </Column>
        <Row {...rest}>
          {hours.map((hour) => (
            <Column key={hour.time} {...SHARE_WIDTH} alignItems="center" gap={3 * k}>
              {text(theme.onFirst, hour.time, 11)}
              <Icon theme={theme} code={hour.code} isDay={hour.isDay} size={24 * k} />
              {text(theme.onFirst, hour.chance, 11)}
              {bold(theme.onFirst, hour.temperature[0])}
            </Column>
          ))}
        </Row>
      </Row>
      <Row {...half} {...SHARE_HEIGHT} background={theme.second}>
        <Column {...lead}>{side(1, theme.onSecond)}</Column>
        <Column {...rest} justifyContent="center" gap={4 * k}>
          <Row width="match_parent">
            {hours.map((hour) => (
              <Column key={hour.time} {...SHARE_WIDTH} alignItems="center">
                {bold(theme.onSecond, hour.temperature[1])}
              </Column>
            ))}
          </Row>
          {fact('High / low', `${high[0]} / ${low[0]}   ${high[1]} / ${low[1]}`)}
          {fact(extra.title, extra.values.join(' / '))}
        </Column>
      </Row>
    </Column>
  );
}

function HoursTall({ theme, content, k }: PartProps) {
  return (
    <Column {...FILL}>
      <PlaceHeader theme={theme} content={content} k={k} height={36 * k} />
      <Now theme={theme} content={content} k={k} height={80 * k} size={60 * k} />
      <Column width="match_parent" paddingHorizontal={18 * k} paddingTop={4 * k}>
        {content.details.map(({ title, values }) => (
          <Column key={title} width="match_parent">
            <Row width="match_parent" height={26 * k} alignItems="center">
              <StatLine theme={theme} title={title} values={values} size={13.5 * k} />
            </Row>
            <Row width="match_parent" height={1} background={theme.line} />
          </Column>
        ))}
      </Column>
      <HourColumns theme={theme} content={content} k={k * 1.12} />
    </Column>
  );
}

/** The place on the left, the conditions on the right. */
function PlaceHeader({ theme, content, k, height }: PartProps & { height: number }) {
  return (
    <Header theme={theme} plain={strip(theme)} stripes={16} width="match_parent" height={height}>
      <Row {...FILL} alignItems="center" paddingHorizontal={18 * k} gap={10 * k}>
        <Column {...SHARE_WIDTH}>
          <Text fit size={15.5 * k} color={theme.onHeader} font={small(theme)}>
            {content.place}
          </Text>
        </Column>
        <Text size={13 * k} color={theme.onHeader} font={small(theme)}>
          {content.label}
        </Text>
      </Row>
    </Header>
  );
}

/** Both temperatures, each with its high and low. */
function Now({ theme, content, k, height, size }: PartProps & { height: number; size: number }) {
  const { temperature, high, low } = content;
  const matchday = theme.design === 'matchday';
  const numberSize = size * (matchday ? 1 : 0.9) * (isLong(temperature) ? 0.72 : 1);
  const side = (index: 0 | 1, color: string, background: string) => {
    // Matchday's dark theme has gold numbers, with white beside them.
    const beside = matchday ? '#ffffff' : color;
    return (
      <Row {...SHARE_WIDTH} height="match_parent" background={background} {...CENTER} gap={10 * k}>
        <Degrees value={temperature[index]} size={numberSize} color={color} theme={theme} />
        <Column gap={3 * k}>
          <Text size={12 * k} color={beside} font={small(theme)}>{`High ${high[index]}`}</Text>
          <Text size={12 * k} color={beside} font={small(theme)}>{`Low ${low[index]}`}</Text>
        </Column>
      </Row>
    );
  };
  return (
    <Row width="match_parent" height={height} background={theme.second} alignItems="center">
      {side(0, theme.onFirst, theme.first)}
      {matchday && <Divider width={1.5 * k} height={height * 0.68} />}
      {side(1, theme.onSecond, theme.second)}
    </Row>
  );
}

/** A line with the value in one unit on each side, as on the Today screen. */
function StatLine({
  theme,
  title,
  values,
  size,
}: {
  theme: Theme;
  title: string;
  values: Pair;
  size: number;
}) {
  const value = (text: string, alignItems: 'flex-start' | 'flex-end') => (
    <Column {...SHARE_WIDTH} alignItems={alignItems}>
      <Text size={size} color={theme.text} font={theme.fonts.bold}>
        {text}
      </Text>
    </Column>
  );
  return (
    <Row width="match_parent" alignItems="center">
      {value(values[0], 'flex-start')}
      <Text size={size} color={theme.muted} font={small(theme)}>
        {title}
      </Text>
      {value(values[1], 'flex-end')}
    </Row>
  );
}

/** The next hours, filling whatever height is left. */
function HourColumns({ theme, content, k }: PartProps) {
  const texts = content.hours.map(({ temperature }) => temperature.join(' / '));
  // Side by side, "102° / 39°" and "-15° / -26°" would not fit at the full size.
  const longest = Math.max(...texts.map((text) => text.length));
  const size = 12.5 * Math.min(1, 8.6 / longest);
  return (
    <Row {...SHARE_HEIGHT} width="match_parent" alignItems="center" paddingHorizontal={6 * k}>
      {content.hours.map(({ time, code, isDay, chance }, i) => (
        <Column key={time} {...SHARE_WIDTH} alignItems="center" gap={1.5 * k}>
          <Text size={10.5 * k} color={theme.muted} font={small(theme)}>
            {time}
          </Text>
          <Icon theme={theme} code={code} isDay={isDay} size={22 * k} />
          <Text size={size * k} color={theme.text} font={theme.fonts.bold}>
            {texts[i]}
          </Text>
          <Text size={10.5 * k} color={theme.muted} font={small(theme)}>
            {chance}
          </Text>
        </Column>
      ))}
    </Row>
  );
}

/** Shown until there is weather to show. */
export function Empty({ theme, width }: { theme: Theme; width: number }) {
  const lines = width < 140 ? ['Tap to', 'open'] : ['Tap to open', 'FC Weather'];
  return (
    <Card background={theme.first} radius={20} label="Tap to open FC Weather">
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
