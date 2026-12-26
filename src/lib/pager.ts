// Page positions count up forever as you swipe forward (3 is the first of three
// pages again), so going past either end keeps moving the same way.

/** The page shown at a position. */
export function pageAt(position: number, count: number) {
  'worklet';
  return ((position % count) + count) % count;
}

/** How many screen widths a page sits from the middle, by the shortest way round. */
export function pageOffset(page: number, position: number, count: number) {
  'worklet';
  return pageAt(page - position + count / 2, count) - count / 2;
}

/** Where a released swipe comes to rest: a flick or half a screen, one page at most. */
export function restingPosition(from: number, position: number, velocity: number) {
  'worklet';
  const heading = Math.round(position + velocity * 0.2);
  return Math.min(from + 1, Math.max(from - 1, heading));
}
