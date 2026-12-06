import { StyleSheet } from 'react-native';

import { spacing, tvSafeArea } from '@/theme/theme';

import { CONTENT_PADDING_TOP } from './RoomGrid.constants';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tvSafeArea.horizontal,
    paddingTop: CONTENT_PADDING_TOP,
    paddingBottom: tvSafeArea.vertical * 3,
  },
  row: {
    flexDirection: 'row',
  },
  title: {
    marginBottom: spacing.md,
  },
});
