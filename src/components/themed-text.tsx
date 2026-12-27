import { Text, type TextProps } from 'react-native';

import { type Theme, useTheme } from '../theme';

type Props = TextProps & {
  size?: number;
  weight?: keyof Theme['fonts'];
  muted?: boolean;
  color?: string;
};

/** Text in the current design's font and colors. */
export function ThemedText({
  size = 16,
  weight = 'regular',
  muted,
  color,
  style,
  ...props
}: Props) {
  const theme = useTheme();
  return (
    <Text
      {...props}
      style={[
        {
          color: color ?? (muted ? theme.muted : theme.text),
          fontFamily: theme.fonts[weight],
          fontSize: size,
          // The two fonts have very different natural line heights.
          lineHeight: Math.round(size * 1.3),
        },
        style,
      ]}
    />
  );
}
