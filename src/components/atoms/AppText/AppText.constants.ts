import { colors } from '../../../theme/theme';

import type { TextTone } from './AppText.types';

export const TONE_COLORS: Readonly<Record<TextTone, string>> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  muted: colors.textMuted,
  accent: colors.accent,
  danger: colors.danger,
};
