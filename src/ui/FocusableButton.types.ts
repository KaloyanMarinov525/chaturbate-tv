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
