import { Children, type ReactElement, type ReactNode } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';

const TAGS = new Map<unknown, string>([
  [Svg, 'svg'],
  [G, 'g'],
  [Path, 'path'],
  [Circle, 'circle'],
]);

const attribute = (name: string) =>
  name === 'viewBox' ? name : name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** Widgets take drawings as SVG text. This writes the app's own drawings out as such. */
export function svgString(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      const { type, props } = child as ReactElement<{ children?: ReactNode }>;
      const tag = TAGS.get(type);
      if (!tag)
        return svgString(typeof type === 'function' ? (type as Function)(props) : props.children);

      const { children, ...rest } = props;
      const attributes = Object.entries(rest)
        .filter(([, value]) => value !== undefined)
        .map(([name, value]) => ` ${attribute(name)}="${value}"`);
      const root = tag === 'svg' ? ' xmlns="http://www.w3.org/2000/svg"' : '';
      return `<${tag}${root}${attributes.join('')}>${svgString(children)}</${tag}>`;
    })
    .join('');
}
