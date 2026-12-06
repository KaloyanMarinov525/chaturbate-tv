import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';

import { LibraryRow } from '@/components/organisms/LibraryRow';
import { useToggleFavouriteRoom } from '@/features/library/hooks/useLibrary';
import { useLibraryRooms } from '@/features/library/hooks/useLibraryRooms';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';

import type { LibraryRowSectionProps } from './LibraryRowSection.types';
import type { LibraryRowHandle } from '@/components/organisms/LibraryRow';
import type { Room } from '@/features/rooms/model/room.types';
import type { LayoutChangeEvent } from 'react-native';

/** A favourites/recents row with its own focus restore; renders nothing when empty. */
export const LibraryRowSection = ({
  listId,
  title,
  wantsInitialFocus,
  onCardFocus,
  onRequestFocusElsewhere,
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

  const { preferredFocusIndex, handleRoomFocus, handleRoomBlur } = useListFocusRestore({
    listId,
    usernames,
    scrollToIndex,
    wantsInitialFocus,
    onCardFocus,
    onRequestFocusElsewhere,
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
