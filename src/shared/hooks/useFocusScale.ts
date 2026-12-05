import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { focusAnimation } from '../../theme/theme';

export interface FocusScale {
  isFocused: boolean;
  /** Spread into an Animated.View style. */
  animatedStyle: { transform: { scale: Animated.Value }[] };
  handleFocus: () => void;
  handleBlur: () => void;
}

/** Smooth scale-up on TV focus, driven on the native thread. */
export function useFocusScale(focusedScale: number = focusAnimation.cardScale): FocusScale {
  // Lazy state keeps one Animated.Value per component without reading a ref during render.
  const [scale] = useState(() => new Animated.Value(1));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const animation = Animated.timing(scale, {
      toValue: isFocused ? focusedScale : 1,
      duration: focusAnimation.durationMs,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [focusedScale, isFocused, scale]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  return {
    isFocused,
    animatedStyle: { transform: [{ scale }] },
    handleFocus,
    handleBlur,
  };
}
