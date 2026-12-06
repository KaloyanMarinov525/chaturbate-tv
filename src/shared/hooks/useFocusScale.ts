import { useCallback, useState } from 'react';
import { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { focusAnimation } from '@/theme/theme';

interface FocusScaleStyle {
  transform: { scale: number }[];
}

export interface FocusScale {
  isFocused: boolean;
  /** Pass to a Reanimated `Animated.View` style. */
  animatedStyle: ReturnType<typeof useAnimatedStyle<FocusScaleStyle>>;
  handleFocus: () => void;
  handleBlur: () => void;
}

const FOCUS_EASING = Easing.out(Easing.quad);

/** Smooth scale-up on TV focus, animated on the UI thread by Reanimated. */
export function useFocusScale(focusedScale: number = focusAnimation.cardScale): FocusScale {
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
}
