import type { ReactNode } from 'react';
import { OverlapWidget } from 'react-native-android-widget';

import type { Theme } from '../theme';
import {
  Card,
  CENTER,
  Column,
  Degrees,
  Divider,
  FILL,
  Header,
  isLong,
  Refreshes,
  Row,
  scaleFor,
  SHARE_HEIGHT,
  SHARE_WIDTH,
  small,
  spoken,
  strip,
  Text,
  Updated,
  type WidgetProps,
} from './parts';

// The widgets that are one row tall.

/** The bottom line of a 1×1, with when it was updated. */
const FOOTER = 19;

/** A 1×1 with the place on top. The line at the bottom refreshes. */
function Small({
  theme,
  content,
  k,
  children,
}: Pick<WidgetProps, 'theme' | 'content'> & { k: number; children: ReactNode }) {
  return (
    <Card background={theme.second} radius={20 * k} label={spoken(content)}>
      <OverlapWidget style={FILL}>
        <Column {...FILL}>{children}</Column>
        <Column {...FILL} justifyContent="flex-end">
          {/* Taller than the line itself, which would be hard to hit. */}
          <Refreshes
            updated={content.updated}
            width="match_parent"
            height={30 * k}
            alignItems="center"
            justifyContent="flex-end"
          >
            <Column height={FOOTER * k} {...CENTER} paddingBottom={3 * k}>
              <Updated
                updated={content.updated}
                size={9.5 * k}
                color={theme.onSecond}
                theme={theme}
              />
            </Column>
          </Refreshes>
        </Column>
      </OverlapWidget>
    </Card>
  );
}

function Place({
  theme,
  content,
  color,
  k,
}: Pick<WidgetProps, 'theme' | 'content'> & { color: string; k: number }) {
  return (
    <Column
      width="match_parent"
      height={25 * k}
      paddingHorizontal={6 * k}
      paddingTop={2 * k}
      {...CENTER}
    >
      <Text fit align="center" size={12.5 * k} color={color} font={small(theme)}>
        {content.place}
      </Text>
    </Column>
  );
}

/** 1×1: the place, and both temperatures next to each other. */
export function SideBySide(props: WidgetProps) {
  const { theme, content } = props;
  const k = scaleFor(props, 76, 96);
  const matchday = theme.design === 'matchday';
  const long = isLong(content.temperature);
  const size = (matchday ? (long ? 23.5 : 29) : long ? 18 : 24) * k;

  const side = (value: string, color: string, background: string) => {
    const [number, unit] = value.split('°');
    return (
      <Column {...SHARE_WIDTH} height="match_parent" background={background} {...CENTER}>
        <Text size={size} color={color} font={theme.fonts.number}>
          {number}
        </Text>
        <Text size={12 * k} color={color} font={small(theme)}>{`°${unit}`}</Text>
      </Column>
    );
  };

  return (
    <Small theme={theme} content={content} k={k}>
      <Header theme={theme} plain={strip(theme)} stripes={6} width="match_parent" height={25 * k}>
        <Place theme={theme} content={content} color={theme.onHeader} k={k} />
      </Header>
      <Row {...SHARE_HEIGHT} width="match_parent" alignItems="center">
        {side(content.temperature[0], theme.onFirst, theme.first)}
        {matchday && <Divider width={1.5 * k} height={36 * k} />}
        {side(content.temperature[1], theme.onSecond, theme.second)}
      </Row>
      <Row width="match_parent" height={FOOTER * k} background={theme.second} />
    </Small>
  );
}

/** 1×1: the place, and the temperatures above each other. */
export function Stacked(props: WidgetProps) {
  const { theme, content } = props;
  const k = scaleFor(props, 76, 96);
  const degrees = (index: 0 | 1, color: string) => (
    <Column {...SHARE_HEIGHT} width="match_parent" {...CENTER}>
      <Degrees value={content.temperature[index]} size={23 * k} color={color} theme={theme} />
    </Column>
  );

  return (
    <Small theme={theme} content={content} k={k}>
      {theme.design === 'matchday' ? (
        <Column {...FILL} alignItems="center">
          <Header
            theme={theme}
            plain={theme.header}
            stripes={6}
            width="match_parent"
            height={25 * k}
          >
            <Place theme={theme} content={content} color={theme.onHeader} k={k} />
          </Header>
          {degrees(0, theme.onFirst)}
          <Divider width={48 * k} height={1.2 * k} />
          {degrees(1, theme.onSecond)}
          <Row height={FOOTER * k} />
        </Column>
      ) : (
        <Column {...FILL}>
          <Column width="match_parent" height={51 * k} background={theme.first}>
            <Place theme={theme} content={content} color={theme.onFirst} k={k} />
            {degrees(0, theme.onFirst)}
          </Column>
          {degrees(1, theme.onSecond)}
          <Row height={FOOTER * k} />
        </Column>
      )}
    </Small>
  );
}

/** 2×1: a scoreboard, with the conditions. */
export function Scoreboard(props: WidgetProps) {
  const { theme, content } = props;
  const { place, label, temperature, updated } = content;
  const k = scaleFor(props, 164, 96);
  const long = isLong(temperature);

  if (theme.design === 'matchday') {
    return (
      <Card background={theme.first} radius={20 * k} label={spoken(content)}>
        <Header
          theme={theme}
          plain={theme.header}
          stripes={10}
          width="match_parent"
          height={38 * k}
        >
          <Row {...FILL} alignItems="center" paddingLeft={12 * k}>
            <Column {...SHARE_WIDTH}>
              <Text fit size={13.5 * k} color={theme.onHeader} font={small(theme)}>
                {place}
              </Text>
              <Text fit size={10.5 * k} color={theme.onHeader} font={small(theme)}>
                {label}
              </Text>
            </Column>
            <Refreshes
              updated={updated}
              height="match_parent"
              paddingLeft={8 * k}
              paddingRight={12 * k}
              {...CENTER}
            >
              <Updated updated={updated} size={10.5 * k} color={theme.onHeader} theme={theme} />
            </Refreshes>
          </Row>
        </Header>
        <Board theme={theme} values={temperature} size={(long ? 35 : 44) * k} line={40 * k} k={k} />
      </Card>
    );
  }

  const half = (top: ReactNode, value: string, color: string, background: string) => (
    <Column {...SHARE_WIDTH} height="match_parent" background={background} {...CENTER}>
      {top}
      <Degrees value={value} size={(long ? 29 : 38) * k} color={color} theme={theme} />
    </Column>
  );
  return (
    <Card background={theme.second} radius={20 * k} label={spoken(content)}>
      <Row {...FILL}>
        {half(
          <Column width="match_parent" height={34 * k} paddingHorizontal={6 * k} {...CENTER}>
            <Text fit align="center" size={12.5 * k} color={theme.onFirst} font={small(theme)}>
              {place}
            </Text>
            <Text fit align="center" size={10.5 * k} color={theme.onFirst} font={small(theme)}>
              {label}
            </Text>
          </Column>,
          temperature[0],
          theme.onFirst,
          theme.first,
        )}
        {half(
          <Refreshes updated={updated} width="match_parent" height={34 * k} {...CENTER}>
            <Updated updated={updated} size={10.5 * k} color={theme.onSecond} theme={theme} />
          </Refreshes>,
          temperature[1],
          theme.onSecond,
          theme.second,
        )}
      </Row>
    </Card>
  );
}

/** 4×1: the biggest numbers. */
export function BigNumbers(props: WidgetProps) {
  const { theme, content } = props;
  const { place, label, temperature, updated } = content;
  const k = scaleFor(props, 340, 96);
  const long = isLong(temperature);
  const about = (color: string): ReactNode => (
    <Column {...SHARE_WIDTH} gap={3 * k} paddingTop={8 * k}>
      <Text fit size={17 * k} color={color} font={small(theme)}>
        {place}
      </Text>
      <Text fit size={12.5 * k} color={color} font={small(theme)}>
        {label}
      </Text>
      <Refreshes updated={updated} width="match_parent" paddingVertical={7 * k}>
        <Updated updated={updated} size={11.5 * k} color={color} theme={theme} />
      </Refreshes>
    </Column>
  );

  return (
    <Card background={theme.second} radius={24 * k} label={spoken(content)}>
      {theme.design === 'matchday' ? (
        <Row {...FILL}>
          <Header
            theme={theme}
            plain={theme.header}
            stripes={8}
            width={136 * k}
            height="match_parent"
          >
            <Row {...FILL} alignItems="center" paddingLeft={18 * k} paddingRight={8 * k}>
              {about(theme.onHeader)}
            </Row>
          </Header>
          <Column {...SHARE_WIDTH} height="match_parent">
            <Board
              theme={theme}
              values={temperature}
              size={(long ? 43 : 56) * k}
              line={52 * k}
              k={k}
            />
          </Column>
        </Row>
      ) : (
        <Row {...FILL}>
          <Row
            width={220 * k}
            height="match_parent"
            background={theme.first}
            alignItems="center"
            paddingLeft={18 * k}
            paddingRight={16 * k}
            gap={8 * k}
          >
            {about(theme.onFirst)}
            <Degrees
              value={temperature[0]}
              size={(long ? 39 : 50) * k}
              color={theme.onFirst}
              theme={theme}
            />
          </Row>
          <Column {...SHARE_WIDTH} height="match_parent" {...CENTER}>
            <Degrees
              value={temperature[1]}
              size={(long ? 39 : 50) * k}
              color={theme.onSecond}
              theme={theme}
            />
          </Column>
        </Row>
      )}
    </Card>
  );
}

/** Matchday's two numbers with a line between them, filling the height that is left. */
function Board({
  theme,
  values,
  size,
  line,
  k,
}: {
  theme: Theme;
  values: [string, string];
  size: number;
  line: number;
  k: number;
}) {
  return (
    <Row {...SHARE_HEIGHT} width="match_parent" alignItems="center">
      <Column {...SHARE_WIDTH} {...CENTER}>
        <Degrees value={values[0]} size={size} color={theme.onFirst} theme={theme} />
      </Column>
      <Divider width={1.5 * k} height={line} />
      <Column {...SHARE_WIDTH} {...CENTER}>
        <Degrees value={values[1]} size={size} color={theme.onSecond} theme={theme} />
      </Column>
    </Row>
  );
}
