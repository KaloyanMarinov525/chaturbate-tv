import { View } from 'react-native';

import { FocusRow } from '@/components/atoms/FocusRow';
import { RoomCard } from '@/components/molecules/RoomCard';
import { useFavouriteUsernames } from '@/features/favourites/hooks/useFavouriteUsernames';
import { useCardGridLayout } from '@/features/rooms/hooks/useCardGridLayout';
import { useStartsAfterGap } from '@/features/rooms/hooks/useStartsAfterGap';
import { IS_TVOS } from '@/theme/platform.constants';

import { styles } from './RoomGridRow.styles';

import type { RoomGridRowProps } from './RoomGridRow.types';

/** One row of RoomGrid's cards. */
export const RoomGridRow = ({
  row,
  renderedRows,
  preferredFocusIndex,
  onRoomPress,
  onRoomLongPress,
  onRoomFocus,
  onRoomBlur,
}: RoomGridRowProps) => {
  const layout = useCardGridLayout();
  const favouriteUsernames = useFavouriteUsernames();
  // While Up is held, focus can reach the first rendered row before the rows above it are there.
  // Android would jump to the nearest card it finds, at the top of the screen; wait here instead.
  const startsAfterGap = useStartsAfterGap(renderedRows, row.rowIndex);

  const cards = row.items.map((room, columnIndex) => {
    const itemIndex = row.firstItemIndex + columnIndex;

    return (
      <RoomCard
        // Slots are keyed by column, not username: a background refresh then updates the
        // existing native view instead of remounting it, so the focused card keeps focus.
        key={`slot-${columnIndex}`}
        room={room}
        index={itemIndex}
        width={layout.cardWidth}
        isFavourite={favouriteUsernames.has(room.username)}
        hasTVPreferredFocus={itemIndex === preferredFocusIndex}
        blocksFocusUp={startsAfterGap && !IS_TVOS}
        onPress={onRoomPress}
        onLongPress={onRoomLongPress}
        onFocus={onRoomFocus}
        onBlur={onRoomBlur}
      />
    );
  });
  // On tvOS, Down from a column past the end of a short last row goes to its last card.
  const needsRowEnd = IS_TVOS && cards.length < layout.columnCount;

  return (
    <View style={[styles.row, { gap: layout.gap, height: layout.rowHeight }]}>
      {needsRowEnd ? cards.slice(0, -1) : cards}
      {needsRowEnd ? <FocusRow style={styles.rowEnd}>{cards.at(-1)}</FocusRow> : null}
    </View>
  );
};
