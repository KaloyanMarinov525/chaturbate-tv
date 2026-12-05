import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { PULSE_DURATION_MS } from './Skeleton.constants';
import { styles } from './Skeleton.styles';

import type { SkeletonProps } from './Skeleton.types';

/** Placeholder block with a soft opacity pulse (native driver). */
export const Skeleton = ({ style }: SkeletonProps) => {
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
};
