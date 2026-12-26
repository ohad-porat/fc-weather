import { pageAt, pageOffset, restingPosition } from '../pager';

test('positions past either end loop round', () => {
  expect([-1, 0, 2, 3, 4].map((position) => pageAt(position, 3))).toEqual([2, 0, 2, 0, 1]);
});

test('the neighbours of every page sit on both sides of it, looping at the ends', () => {
  expect([0, 1, 2].map((page) => pageOffset(page, 0, 3))).toEqual([0, 1, -1]);
  expect([0, 1, 2].map((page) => pageOffset(page, 2, 3))).toEqual([1, -1, 0]);
  expect([0, 1, 2].map((page) => pageOffset(page, 3, 3))).toEqual([0, 1, -1]);
  expect(pageOffset(0, 2.25, 3)).toBe(0.75);
});

test('a swipe needs half a screen or a flick, and moves one page at most', () => {
  expect(restingPosition(0, 0.3, 0)).toBe(0);
  expect(restingPosition(0, 0.6, 0)).toBe(1);
  expect(restingPosition(0, 0.2, 2)).toBe(1);
  expect(restingPosition(0, -0.2, -2)).toBe(-1);
  expect(restingPosition(0, 0.9, 20)).toBe(1);
  // Dragged forward, then flicked back.
  expect(restingPosition(0, 0.6, -2)).toBe(0);
});
