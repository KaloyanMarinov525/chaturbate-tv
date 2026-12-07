import { StyleSheet } from 'react-native';

import { roomCardLayout, scaleSize, spacing } from '@/theme/theme';

export const styles = StyleSheet.create({
  meta: {
    height: roomCardLayout.metaHeight,
    paddingTop: spacing.sm,
  },
  line: {
    height: scaleSize(14),
  },
});
