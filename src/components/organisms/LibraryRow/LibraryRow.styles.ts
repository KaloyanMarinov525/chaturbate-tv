import { StyleSheet } from 'react-native';

import { spacing, tvSafeArea } from '../../../theme/theme';

import { FOCUS_BLEED } from './LibraryRow.constants';

export const styles = StyleSheet.create({
  section: {
    marginBottom: spacing.lg,
  },
  title: {
    marginBottom: spacing.xs,
  },
  // Full-bleed: cards scroll to the screen edges while the first one lines up with the page.
  list: {
    marginHorizontal: -tvSafeArea.horizontal,
  },
  listContent: {
    paddingHorizontal: tvSafeArea.horizontal,
    paddingVertical: FOCUS_BLEED,
  },
});
