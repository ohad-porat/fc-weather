import type { ReactNode } from 'react';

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

/**
 * The place, with when it was updated under it. On a 1×1 a smaller spot would be hard to
 * hit, so all of this refreshes.
 */
function PlaceAndTime({
  theme,
  content,
  color,
  k,
}: Omit<WidgetProps, 'width' | 'height'> & { color: string; k: number }) {
  return (
    <Refreshes
      updated={content.updated}
      width="match_parent"
      height={38 * k}
      paddingHorizontal={6 * k}
      {...CENTER}
    >
      <Text fit align="center" size={12.5 * k} color={color} font={small(theme)}>
        {content.place}
      </Text>
      <Updated updated={content.updated} size={9.5 * k} color={color} theme={theme} />
    </Refreshes>
  );
}

/** 1×1: the place, and both temperatures next to each other. */
export function SideBySide(props: WidgetProps) {
  const { theme, content } = props;
  const k = scaleFor(props, 76, 96);
  const matchday = theme.design === 'matchday';
  const size = (isLong(content.temperature) ? 23.5 : 32) * (matchday ? 1 : 0.76) * k;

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
      <Header theme={theme} plain={strip(theme)} stripes={6} width="match_parent" height={38 * k}>
        <PlaceAndTime theme={theme} content={content} color={theme.onHeader} k={k} />
      </Header>
      <Row {...SHARE_HEIGHT} width="match_parent" alignItems="center">
        {side(content.temperature[0], theme.onFirst, theme.first)}
        {matchday && <Divider width={1.5 * k} height={38 * k} />}
        {side(content.temperature[1], theme.onSecond, theme.second)}
      </Row>
    </Card>
  );
}

/** 1×1: the place, and the temperatures above each other. */
export function Stacked(props: WidgetProps) {
  const { theme, content } = props;
  const k = scaleFor(props, 76, 96);
  const matchday = theme.design === 'matchday';
  const degrees = (index: 0 | 1, color: string) => (
    <Degrees
      value={content.temperature[index]}
      size={(matchday ? 25 : 24) * k}
      color={color}
      theme={theme}
    />
  );

  return (
    <Card background={theme.second} radius={20 * k} label={spoken(content)}>
      {matchday ? (
        <Column {...FILL} alignItems="center">
          <Header
            theme={theme}
            plain={theme.header}
            stripes={6}
            width="match_parent"
            height={38 * k}
          >
            <PlaceAndTime theme={theme} content={content} color={theme.onHeader} k={k} />
          </Header>
          <Column {...SHARE_HEIGHT} {...CENTER}>
            {degrees(0, theme.onFirst)}
          </Column>
          <Divider width={48 * k} height={1.2 * k} />
          <Column {...SHARE_HEIGHT} {...CENTER}>
            {degrees(1, theme.onSecond)}
          </Column>
        </Column>
      ) : (
        <Column {...FILL}>
          <Column width="match_parent" height={65 * k} background={theme.first} alignItems="center">
            <PlaceAndTime theme={theme} content={content} color={theme.onFirst} k={k} />
            {degrees(0, theme.onFirst)}
          </Column>
          <Column {...SHARE_HEIGHT} width="match_parent" {...CENTER}>
            {degrees(1, theme.onSecond)}
          </Column>
        </Column>
      )}
    </Card>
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
