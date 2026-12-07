import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface ScreenProps {
  children: ReactNode;
  /** Applied over the defaults, for a page that differs from them. */
  style?: StyleProp<ViewStyle>;
}
