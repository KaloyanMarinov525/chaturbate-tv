import { View } from 'react-native';

import { styles } from './Screen.styles';

import type { ScreenProps } from './Screen.types';

/** The outermost view of every page: fills the screen with the app's background. */
export const Screen = ({ style, children }: ScreenProps) => {
  return <View style={[styles.screen, style]}>{children}</View>;
};
