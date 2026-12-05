import { forwardRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { AppText } from './AppText';
import { colors, focusAnimation, radii, spacing } from './theme';
import { useFocusScale } from './useFocusScale';

import type { ElementRef } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type FocusableButtonVariant = 'chip' | 'primary' | 'secondary';

export interface FocusableButtonProps {
  label: string;
  onPress: () => void;
  variant?: FocusableButtonVariant;
  /** Chips: highlights the active filter value. */
  isSelected?: boolean;
  hasTVPreferredFocus?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  onFocus?: () => void;
}

export const FocusableButton = forwardRef<ElementRef<typeof Pressable>, FocusableButtonProps>(
  function FocusableButton(
    {
      label,
      onPress,
      variant = 'secondary',
      isSelected = false,
      hasTVPreferredFocus = false,
      disabled = false,
      style,
      accessibilityLabel,
      onFocus,
    },
    forwardedRef,
  ) {
    const { isFocused, animatedStyle, handleFocus, handleBlur } = useFocusScale(
      focusAnimation.chipScale,
    );

    const handleFocusWithCallback = () => {
      handleFocus();
      onFocus?.();
    };

    return (
      <Pressable
        ref={forwardedRef}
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
  },
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    backgroundColor: colors.accent,
  },
  focused: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.focusRing,
  },
  focusedLabel: {
    color: colors.background,
  },
  disabled: {
    opacity: 0.4,
  },
});

const variantStyles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceRaised,
  },
  primary: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.accent,
  },
  secondary: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.surfaceRaised,
  },
});
