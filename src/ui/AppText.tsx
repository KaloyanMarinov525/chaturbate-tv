import { StyleSheet, Text } from 'react-native';

import { colors, typography } from './theme';

import type { TypographyVariant } from './theme';
import type { TextProps } from 'react-native';

export type TextTone = 'primary' | 'secondary' | 'muted' | 'accent' | 'danger';

const TONE_COLORS: Readonly<Record<TextTone, string>> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  danger: colors.danger,
};

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
}

export function AppText({ variant = 'body', tone = 'primary', style, ...textProps }: AppTextProps) {
  return (
    <Text
      {...textProps}
      style={[styles.base, typography[variant], { color: TONE_COLORS[tone] }, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
