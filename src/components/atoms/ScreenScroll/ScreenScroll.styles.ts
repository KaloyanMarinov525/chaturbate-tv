import { StyleSheet } from 'react-native';

import { tvSafeArea } from '@/theme/theme';

import { CONTENT_PADDING_TOP } from './ScreenScroll.constants';

export const styles = StyleSheet.create({
  content: {
    paddingHorizontal: tvSafeArea.horizontal,
    paddingTop: CONTENT_PADDING_TOP,
    paddingBottom: tvSafeArea.vertical * 3,
  },
});
