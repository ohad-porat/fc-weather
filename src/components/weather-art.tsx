import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { condition, type Sky } from '../lib/conditions';
import { type Theme, useTheme } from '../theme';

const RAYS = Array.from({ length: 8 }, (_, i) => {
  const x = Math.cos((i * Math.PI) / 4);
  const y = Math.sin((i * Math.PI) / 4);
  return `M${12 + 6.6 * x} ${12 + 6.6 * y}L${12 + 9.2 * x} ${12 + 9.2 * y}`;
}).join('');
const MOON = 'M15.5 14.6A7 7 0 0 1 9.4 4.2a7.6 7.6 0 1 0 9.4 9.6 7 7 0 0 1-3.3.8Z';
const CLOUD = 'M7.5 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18.4 11.6 3.8 3.8 0 0 1 18 19Z';
const BOLT = 'M13.4 13.6 9.8 18.6h2.6l-1 4 4.2-5.4h-2.8l1.4-3.6Z';

type IconProps = { code: number; isDay?: boolean; size: number };

/** The small icon for a condition. */
export function WeatherIcon({ code, isDay = true, size }: IconProps) {
  const theme = useTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={condition(code).label}>
      {drawIcon(theme, code, isDay, size)}
    </View>
  );
}

/** Widgets use the drawings too, and cannot call hooks, so these take the theme directly. */
export function drawIcon(theme: Theme, code: number, isDay: boolean, size: number) {
  const { sky } = condition(code);
  const lifted = sky.falling || sky.fog;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {sky.sun && (
        <G transform={sky.cloud ? 'translate(-1.5 -3.5) scale(.86)' : undefined}>
          {isDay ? (
            <>
              <Circle cx={12} cy={12} r={4.6} fill={theme.sun} />
              <Path d={RAYS} stroke={theme.sun} strokeWidth={1.8} strokeLinecap="round" />
            </>
          ) : (
            <Path d={MOON} fill={theme.sun} transform={sky.cloud ? 'translate(5 0)' : undefined} />
          )}
        </G>
      )}
      {sky.cloud && (
        <Path
          d={CLOUD}
          fill={theme.cloud}
          transform={`translate(${sky.sun ? 1.6 : 0} ${lifted ? -3.4 : sky.sun ? 2.4 : -1})`}
        />
      )}
      <Falling sky={sky} spots={[8, 12.4, 16.8]} top={17.6} unit={1} color={theme.rain} />
      {sky.fog && (
        <Path
          d="M6 18.6h12M8.5 21.8h7"
          stroke={theme.cloud}
          strokeWidth={1.8}
          strokeLinecap="round"
        />
      )}
      {sky.lightning && <Path d={BOLT} fill={theme.sun} />}
    </Svg>
  );
}

type FallingProps = { sky: Sky; spots: number[]; top: number; unit: number; color: string };

/** Drops, flakes or hailstones under a cloud. Lightning takes the middle spot. */
function Falling({ sky: { falling, lightning }, spots, top, unit, color }: FallingProps) {
  if (!falling) return null;
  return spots.map((x, i) => {
    if (lightning && i === Math.floor(spots.length / 2)) return null;
    const drop = falling === 'rain' || (falling === 'mixed' && i % 2 === 0);
    return drop ? (
      <Path
        key={x}
        d={`M${x + 0.6 * unit} ${top}l${-1.4 * unit} ${3.8 * unit}`}
        stroke={color}
        strokeWidth={1.9 * unit}
        strokeLinecap="round"
      />
    ) : (
      <Circle
        key={x}
        cx={x}
        cy={top + (i % 2 ? 3.2 : 1) * unit}
        r={(falling === 'hail' ? 1.5 : 1.25) * unit}
        fill={color}
      />
    );
  });
}

const BIG_CLOUD = 'M20 80a26 26 0 0 1 4-51 40 40 0 0 1 75-9 32 32 0 0 1 50 22 20 20 0 0 1-3 38Z';
const BIG_CLOUD_SHADE = 'M20 80a26 26 0 0 1-22-22c30 10 60-6 84 2s50 4 76-14a20 20 0 0 1-12 34Z';

export const SCENE = { width: 240, height: 126 };

/** The large drawing above the Matchday scoreboard. */
export function WeatherScene({ code, isDay }: { code: number; isDay: boolean }) {
  return drawScene(useTheme(), code, isDay);
}

export function drawScene({ isDark }: Theme, code: number, isDay: boolean) {
  const { sky } = condition(code);
  const disc = isDark ? '#ffe7b5' : '#ffffff';
  const cloud = isDark ? '#ffffff' : '#002651';
  const shade = isDark ? '#c9d8ea' : '#0c3b73';
  const lifted = sky.falling || sky.fog;
  return (
    <Svg width={SCENE.width} height={SCENE.height} viewBox={`0 0 ${SCENE.width} ${SCENE.height}`}>
      {sky.sun && (
        <G transform={`translate(${sky.cloud ? 96 : 120} 58)`}>
          <Circle r={54} fill={disc} />
          {!isDay && (
            <>
              <Circle cx={-22} cy={-16} r={10} fill="#f0d79f" />
              <Circle cx={-6} cy={22} r={7} fill="#f0d79f" />
              <Circle cx={18} cy={-26} r={6} fill="#f0d79f" />
            </>
          )}
        </G>
      )}
      {sky.cloud && !sky.sun && !lifted && (
        <G transform="translate(28 6) scale(.62)">
          <Path d={BIG_CLOUD} fill={disc} />
        </G>
      )}
      {sky.cloud && (
        <G
          transform={
            sky.sun
              ? 'translate(82 34) scale(.92)'
              : lifted
                ? 'translate(57 11) scale(.82)'
                : 'translate(50 24) scale(.92)'
          }
        >
          <Path d={BIG_CLOUD} fill={cloud} />
          <Path d={BIG_CLOUD_SHADE} fill={shade} />
        </G>
      )}
      <Falling sky={sky} spots={[76, 98, 120, 142, 164]} top={86} unit={4.4} color={disc} />
      {sky.fog && (
        <Path d="M54 90h132M78 108h84" stroke={disc} strokeWidth={9} strokeLinecap="round" />
      )}
      {sky.lightning && (
        <G transform="translate(66 22) scale(4.2)">
          <Path d={BOLT} fill={disc} />
        </G>
      )}
    </Svg>
  );
}
