import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/atoms/AppText';
import { useFocusScale } from '@/shared/hooks/useFocusScale';
import { focusAnimation } from '@/theme/theme';

import { styles, variantStyles } from './FocusableButton.styles';

import type { FocusableButtonProps } from './FocusableButton.types';

export const FocusableButton = ({
  label,
  onPress,
  variant = 'secondary',
  isSelected = false,
  hasTVPreferredFocus = false,
  disabled = false,
  style,
  accessibilityLabel,
  onFocus,
}: FocusableButtonProps) => {
  const { isFocused, animatedStyle, handleFocus, handleBlur } = useFocusScale(
    focusAnimation.chipScale,
  );

  const handleFocusWithCallback = () => {
    handleFocus();
    onFocus?.();
  };

  return (
    <Pressable
      onPress={onPress}
      onFocus={handleFocusWithCallback}
      onBlur={handleBlur}
      hasTVPreferredFocus={hasTVPreferredFocus}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: isSelected, disabled }}
      style={style}
    >
      <Animated.View
        style={[
          styles.container,
          variantStyles[variant],
          isSelected && styles.selected,
          isFocused && styles.focused,
          disabled && styles.disabled,
          animatedStyle,
        ]}
      >
        <AppText
          variant="label"
          tone={isFocused || isSelected || variant === 'primary' ? 'primary' : 'secondary'}
          style={isFocused && styles.focusedLabel}
          numberOfLines={1}
        >
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
};
