import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';

import { LibraryRow } from '@/components/organisms/LibraryRow';
import { useToggleFavouriteRoom } from '@/features/library/hooks/useLibrary';
import { useLibraryRooms } from '@/features/library/hooks/useLibraryRooms';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useListFocus } from '@/features/rooms/hooks/useListFocus';

import type { LibraryRowSectionProps } from './LibraryRowSection.types';
import type { LibraryRowHandle } from '@/components/organisms/LibraryRow';
import type { Room } from '@/features/rooms/model/room.types';
import type { LayoutChangeEvent } from 'react-native';

/**
 * A favourites/recents row with its own list focus. It renders nothing when empty but keeps its
 * focus hooks, so coming back from the player to an emptied row still hands focus elsewhere.
 */
export const LibraryRowSection = ({
  listId,
  title,
  wantsInitialFocus,
  onCardFocus,
  onNoCardToFocus,
  onRowFocus,
}: LibraryRowSectionProps) => {
  const libraryRooms = useLibraryRooms(listId);
  const openRoom = useOpenRoom();
  const toggleFavouriteRoom = useToggleFavouriteRoom();
  const rowRef = useRef<LibraryRowHandle>(null);
  const rowTopRef = useRef(0);
  const usernames = useMemo(() => libraryRooms.map(({ room }) => room.username), [libraryRooms]);

  const scrollToIndex = useCallback((index: number) => {
    rowRef.current?.scrollToIndex(index);
  }, []);

  const { preferredFocusIndex, handleRoomFocus, handleRoomBlur } = useListFocus({
    listId,
    usernames,
    scrollToIndex,
    wantsInitialFocus,
    onCardFocus,
    onNoCardToFocus,
  });

  const handleRowLayout = useCallback((event: LayoutChangeEvent) => {
    rowTopRef.current = event.nativeEvent.layout.y;
  }, []);

  const handleCardFocus = useCallback(
    (room: Room, index: number) => {
      handleRoomFocus(room, index);
      onRowFocus(rowTopRef.current);
    },
    [handleRoomFocus, onRowFocus],
  );

  const handleRoomPress = useCallback(
    (_: Room, index: number) => {
      openRoom(listId, usernames, index);
    },
    [listId, openRoom, usernames],
  );

  if (libraryRooms.length === 0) {
    return null;
  }

  return (
    <View onLayout={handleRowLayout}>
      <LibraryRow
        ref={rowRef}
        title={title}
        libraryRooms={libraryRooms}
        preferredFocusIndex={preferredFocusIndex}
        onRoomPress={handleRoomPress}
        onRoomLongPress={toggleFavouriteRoom}
        onRoomFocus={handleCardFocus}
        onRoomBlur={handleRoomBlur}
      />
    </View>
  );
};
