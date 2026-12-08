import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';

import { SavedRoomsRow } from '@/components/organisms/SavedRoomsRow';
import { useToggleFavouriteRoom } from '@/features/favourites/hooks/useToggleFavouriteRoom';
import { useOpenRoom } from '@/features/player/hooks/useOpenRoom';
import { useListFocusRestore } from '@/features/rooms/hooks/useListFocusRestore';

import type { SavedRoomsSectionProps } from './SavedRoomsSection.types';
import type { SavedRoomsRowHandle } from '@/components/organisms/SavedRoomsRow';
import type { Room } from '@/features/rooms/model/room.types';
import type { LayoutChangeEvent } from 'react-native';

/** A row of saved rooms with its own focus restore; renders nothing when empty. */
export const SavedRoomsSection = ({
  listId,
  title,
  savedRooms,
  wantsInitialFocus,
  onCardFocus,
  onRequestFocusElsewhere,
  onRowFocus,
}: SavedRoomsSectionProps) => {
  const openRoom = useOpenRoom();
  const toggleFavouriteRoom = useToggleFavouriteRoom();
  const rowRef = useRef<SavedRoomsRowHandle>(null);
  const rowTopRef = useRef(0);
  const usernames = useMemo(() => savedRooms.map(({ room }) => room.username), [savedRooms]);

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

  if (savedRooms.length === 0) {
    return null;
  }

  return (
    <View onLayout={handleRowLayout}>
      <SavedRoomsRow
        ref={rowRef}
        title={title}
        savedRooms={savedRooms}
        preferredFocusIndex={preferredFocusIndex}
        onRoomPress={handleRoomPress}
        onRoomLongPress={toggleFavouriteRoom}
        onRoomFocus={handleCardFocus}
        onRoomBlur={handleRoomBlur}
      />
    </View>
  );
};
