import { StyleSheet } from 'react-native';

import { colors, radii, spacing, tvSafeArea } from '../../../theme/theme';

export const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: tvSafeArea.vertical,
    right: tvSafeArea.horizontal,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
