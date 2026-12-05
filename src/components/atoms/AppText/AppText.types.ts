import type { TypographyVariant } from '../../../theme/theme';
import type { TextProps } from 'react-native';

export type TextTone = 'primary' | 'secondary' | 'muted' | 'accent' | 'danger';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
}
