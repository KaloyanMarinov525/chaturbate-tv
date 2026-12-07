import { TVFocusGuideView } from 'react-native';

import { IS_TVOS } from '@/theme/platform.constants';

import type { FocusRowProps } from './FocusRow.types';

/**
 * A row of focusable items that Up and Down can enter from anywhere along its width. tvOS only
 * looks straight up or down, so without this a short row (or buttons at one end of a wide one) is
 * skipped from the other side of the screen. Focus goes to the item last focused in the row, else
 * its first. Android finds the nearest item by itself, so there this is a plain view.
 */
export const FocusRow = ({ style, children }: FocusRowProps) => {
  return (
    <TVFocusGuideView autoFocus={IS_TVOS} style={style}>
      {children}
    </TVFocusGuideView>
  );
};
