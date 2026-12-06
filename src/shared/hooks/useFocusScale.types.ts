import type { useAnimatedStyle } from 'react-native-reanimated';

export interface FocusScaleStyle {
  transform: { scale: number }[];
}

export interface FocusScale {
  isFocused: boolean;
  /** Pass to a Reanimated `Animated.View` style. */
  animatedStyle: ReturnType<typeof useAnimatedStyle<FocusScaleStyle>>;
  handleFocus: () => void;
  handleBlur: () => void;
}
