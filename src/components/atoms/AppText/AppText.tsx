import { Text } from 'react-native';

import { typography } from '../../../theme/theme';

import { TONE_COLORS } from './AppText.constants';
import { styles } from './AppText.styles';

import type { AppTextProps } from './AppText.types';

export const AppText = ({
  variant = 'body',
  tone = 'primary',
  style,
  ...textProps
}: AppTextProps) => {
  return (
    <Text
      {...textProps}
      style={[styles.base, typography[variant], { color: TONE_COLORS[tone] }, style]}
    />
  );
};
