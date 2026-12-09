import { useCallback, useState } from 'react';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { focusAnimation } from '@/theme/theme';

import { FOCUS_EASING } from './useFocusScale.constants';

import type { FocusScale, FocusScaleStyle } from './useFocusScale.types';

/** Smooth scale-up on TV focus, animated on the UI thread by Reanimated. */
export const useFocusScale = (focusedScale: number = focusAnimation.cardScale): FocusScale => {
  const scale = useSharedValue(1);
  const [isFocused, setIsFocused] = useState(false);

  const animatedStyle = useAnimatedStyle<FocusScaleStyle>(() => ({
    transform: [{ scale: scale.get() }],
  }));

  const animateTo = useCallback(
    (targetScale: number) => {
      scale.set(
        withTiming(targetScale, { duration: focusAnimation.durationMs, easing: FOCUS_EASING }),
      );
    },
    [scale],
  );

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    animateTo(focusedScale);
  }, [animateTo, focusedScale]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    animateTo(1);
  }, [animateTo]);

  return { isFocused, animatedStyle, handleFocus, handleBlur };
};
