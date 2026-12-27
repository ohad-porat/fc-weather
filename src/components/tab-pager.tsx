import { router, useFocusEffect } from 'expo-router';
import { TabSlot, useTabTrigger } from 'expo-router/ui';
import type { ReactNode } from 'react';
import { useCallback, useEffect } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { pageAt, pageOffset, restingPosition } from '../lib/pager';
import { useTheme } from '../theme';

type Tab = { name: string; href: '/' | '/hourly' | '/daily' };

const SETTLE = { duration: 250, easing: Easing.out(Easing.cubic) };

/** The tab screens side by side: swipe to change tab, looping past either end. */
export function TabPager({ tabs }: { tabs: readonly Tab[] }) {
  const { width } = useWindowDimensions();
  const { getTrigger, switchTab } = useTabTrigger({ name: tabs[0].name });
  const focused = tabs.findIndex(({ name }) => getTrigger(name)?.isFocused);
  const count = tabs.length;

  const position = useSharedValue(focused);
  const resting = useSharedValue(focused);

  // Tabs normally load on first visit, which would leave a blank page under the finger.
  // Only while in front: from behind another screen, this would load a second set of tabs.
  useFocusEffect(
    useCallback(() => {
      for (const { href } of tabs) router.prefetch(href);
    }, [tabs]),
  );

  // A tab chosen any other way (tab bar, back button) shows at once.
  useEffect(() => {
    if (pageAt(resting.value, count) === focused) return;
    resting.value = focused;
    position.value = focused;
  }, [focused, count, position, resting]);

  const open = (page: number) => switchTab(tabs[page].name, {});

  const swipe = usePanGesture({
    // Sideways only: anything steeper is left to the list underneath.
    activeOffsetX: [-15, 15],
    failOffsetY: [-12, 12],
    onUpdate: ({ changeX }) => {
      'worklet';
      const moved = position.value - changeX / width;
      position.value = Math.min(resting.value + 1, Math.max(resting.value - 1, moved));
    },
    onDeactivate: ({ velocityX, canceled }) => {
      'worklet';
      const from = resting.value;
      const to = canceled ? from : restingPosition(from, position.value, -velocityX / width);
      resting.value = to;
      position.value = withTiming(to, SETTLE);
      if (to !== from) scheduleOnRN(open, pageAt(to, count));
    },
  });

  return (
    <GestureDetector gesture={swipe}>
      <Animated.View style={styles.pager}>
        <TabSlot
          // Inactive pages stay attached, so they can slide into view.
          detachInactiveScreens={false}
          renderFn={(descriptor, { isFocused }) => (
            <Page
              page={tabs.findIndex(({ name }) => name === descriptor.route.name)}
              position={position}
              count={count}
              width={width}
              isFocused={isFocused}
            >
              {descriptor.render()}
            </Page>
          )}
        />
      </Animated.View>
    </GestureDetector>
  );
}

type PageProps = {
  page: number;
  position: SharedValue<number>;
  count: number;
  width: number;
  isFocused: boolean;
  children: ReactNode;
};

function Page({ page, position, count, width, isFocused, children }: PageProps) {
  const { background } = useTheme();
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateX: pageOffset(page, position.value, count) * width }],
  }));
  return (
    // Screen readers should only find the page in view.
    <Animated.View
      aria-hidden={!isFocused}
      style={[StyleSheet.absoluteFill, { backgroundColor: background }, slide]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  pager: { flex: 1, overflow: 'hidden' },
});
