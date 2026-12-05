import type { StyleProp, ViewStyle } from 'react-native';

export interface StateAction {
  label: string;
  onPress: () => void;
}

export interface StateViewProps {
  title: string;
  message?: string;
  primaryAction?: StateAction;
  secondaryAction?: StateAction;
  /** Give the primary action TV focus when the view appears (e.g. Retry). */
  focusPrimaryAction?: boolean;
  /** Stack actions vertically, e.g. in the player where Left/Right are reserved for zapping. */
  actionsLayout?: 'row' | 'column';
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export interface TonedStateViewProps extends StateViewProps {
  titleTone: 'primary' | 'danger';
}
