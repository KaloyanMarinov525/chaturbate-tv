import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';

import { colors, radii } from './theme';

import type { StyleProp, ViewStyle } from 'react-native';

const PULSE_DURATION_MS = 700;

export interface SkeletonProps {
  style?: StyleProp<ViewStyle>;
}

/** Placeholder block with a soft opacity pulse (native driver). */
export function Skeleton({ style }: SkeletonProps) {
  const [opacity] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: PULSE_DURATION_MS,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: PULSE_DURATION_MS,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    pulse.start();

    return () => {
      pulse.stop();
    };
  }, [opacity]);

  return <Animated.View style={[styles.block, style, { opacity }]} />;
}

const styles = StyleSheet.create({
  block: {
    backgroundColor: colors.skeleton,
    borderRadius: radii.md,
  },
});
