import type { ReactNode } from 'react';

import type { Theme } from '../theme';
import type { Content, Pair } from './content';
import {
  Card,
  CENTER,
  Column,
  FILL,
  Header,
  Icon,
  Refreshes,
  Row,
  SHARE_HEIGHT,
  SHARE_WIDTH,
  small,
  Text,
  Updated,
} from './parts';

type Size = { width: number; height: number };
/** A favorite city. Its weather can be missing until the first download. */
export type PlaceRow = { name: string; content: Content | null };

const WIDTH = 340;
const HEADER = 36;
const ROW = 42;
const COLUMN = 62;
/** Visible on both of Halves' colors. */
const LINE = '#7d94b452';

const scaleFor = ({ width, height }: Size) => Math.min(width / WIDTH, height / (HEADER + 4 * ROW));

/** How many cities fit. A taller widget shows more of them. */
export const placesThatFit = (size: Size) =>
  // The small extra lets a row that is a hair too tall still count.
  Math.floor((size.height / scaleFor(size) - HEADER) / ROW + 0.05);

/** 4×2: the favorite cities as a league table. */
export function PlacesTable({
  theme,
  updated,
  units,
  rows,
  ...size
}: Size & { theme: Theme; updated: string; units: Pair; rows: PlaceRow[] }) {
  const k = scaleFor(size);
  const matchday = theme.design === 'matchday';
  const last = matchday ? theme.text : theme.onSecond;

  const cell = (text: string, color: string, background?: string) => (
    <Column width={COLUMN * k} height="match_parent" background={background} {...CENTER}>
      <Text size={15 * k} color={color} font={theme.fonts.bold}>
        {text}
      </Text>
    </Column>
  );
  const line = (key: number, row: PlaceRow | undefined): ReactNode => {
    const background = matchday ? theme.background : theme.first;
    const values = row?.content?.temperature.map((value) => value.slice(0, -1)) ?? ['–', '–'];
    return (
      <Column key={key} {...SHARE_HEIGHT} width="match_parent" background={background}>
        <Row {...FILL}>
          <Column {...SHARE_WIDTH} height="match_parent">
            {row && <Row width="match_parent" height={1} background={LINE} />}
            <Row
              {...SHARE_HEIGHT}
              width="match_parent"
              alignItems="center"
              paddingLeft={18 * k}
              gap={10 * k}
            >
              {row?.content ? (
                <Icon
                  theme={theme}
                  code={row.content.code}
                  isDay={row.content.isDay}
                  size={24 * k}
                />
              ) : (
                <Row width={24 * k} height={24 * k} />
              )}
              <Column {...SHARE_WIDTH}>
                <Text fit size={15.5 * k} color={theme.text} font={small(theme)}>
                  {row?.name ?? ''}
                </Text>
              </Column>
              {row?.content?.asOf && (
                <Text size={11 * k} color={theme.muted} font={small(theme)}>
                  {row.content.asOf}
                </Text>
              )}
            </Row>
          </Column>
          {[0, 1].map((i) => (
            <Column
              key={i}
              width={COLUMN * k}
              height="match_parent"
              background={i && !matchday ? theme.second : undefined}
            >
              {row && <Row width="match_parent" height={1} background={LINE} />}
              <Column {...SHARE_HEIGHT} width="match_parent" {...CENTER}>
                <Text size={15 * k} color={i ? last : theme.text} font={theme.fonts.bold}>
                  {row ? values[i] : ''}
                </Text>
              </Column>
            </Column>
          ))}
        </Row>
      </Column>
    );
  };

  const label = rows
    .map(({ name, content }) => `${name}: ${content?.temperature.join(', ') ?? 'no weather yet'}`)
    .join('. ');
  return (
    <Card background={matchday ? theme.background : theme.first} radius={24 * k} label={label}>
      <Header
        theme={theme}
        plain={theme.first}
        stripes={16}
        width="match_parent"
        height={HEADER * k}
      >
        <Row {...FILL} alignItems="center" paddingLeft={18 * k}>
          <Column {...SHARE_WIDTH}>
            <Text size={15 * k} color={theme.onHeader} font={small(theme)}>
              My places
            </Text>
          </Column>
          <Refreshes updated={updated} height="match_parent" paddingHorizontal={10 * k} {...CENTER}>
            <Updated updated={updated} size={11.5 * k} color={theme.onHeader} theme={theme} />
          </Refreshes>
          {cell(units[0], theme.onHeader)}
          {cell(
            units[1],
            matchday ? theme.onHeader : theme.onSecond,
            matchday ? undefined : theme.second,
          )}
        </Row>
      </Header>
      {Array.from({ length: placesThatFit(size) }, (_, i) => line(i, rows[i]))}
    </Card>
  );
}
