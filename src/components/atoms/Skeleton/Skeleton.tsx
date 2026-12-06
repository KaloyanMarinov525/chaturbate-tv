import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { PULSE_DURATION_MS, PULSE_MIN_OPACITY } from './Skeleton.constants';
import { styles } from './Skeleton.styles';

import type { SkeletonProps } from './Skeleton.types';

/** Placeholder block with a soft opacity pulse, animated on the UI thread. */
export const Skeleton = ({ style }: SkeletonProps) => {
  const opacity = useSharedValue(PULSE_MIN_OPACITY);

  useEffect(() => {
    // Up to full opacity and back down, forever (-1 repeats, `true` reverses each pass).
    opacity.set(
      withRepeat(
        withTiming(1, { duration: PULSE_DURATION_MS, easing: Easing.inOut(Easing.quad) }),
        -1,
        true,
      ),
    );

    return () => {
      cancelAnimation(opacity);
    };
  }, [opacity]);

  const pulseStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return <Animated.View style={[styles.block, style, pulseStyle]} />;
};
