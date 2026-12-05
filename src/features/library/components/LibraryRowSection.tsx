import { useCallback, useMemo, useRef } from 'react';
import { View } from 'react-native';

import { useListFocusRestore } from '../../rooms/hooks/useListFocusRestore';

import { LibraryRow } from './LibraryRow';

import type { LibraryRowHandle } from './LibraryRow';
import type { RoomListId } from '../../player/model/playbackQueue';
import type { CardGridLayout } from '../../rooms/hooks/useCardGridLayout';
import type { Room } from '../../rooms/model/room';
import type { LibraryRoom } from '../model/libraryLists';
import type { LayoutChangeEvent } from 'react-native';

export interface LibraryRowSectionProps {
  listId: Extract<RoomListId, 'favourites' | 'recents'>;
  title: string;
  libraryRooms: readonly LibraryRoom[];
  layout: CardGridLayout;
  favouriteUsernames: ReadonlySet<string>;
  wantsInitialFocus: boolean;
  onCardFocus: () => void;
  onRequestFocusElsewhere: () => void;
  /** Called with the row's top (dp within the screen header) whenever one of its cards is focused. */
  onRowFocus: (rowTop: number) => void;
  onOpenRoom: (listId: RoomListId, usernames: readonly string[], index: number) => void;
  onToggleFavourite: (room: Room) => void;
}

/** A favourites/recents row with its own focus restore; renders nothing when empty. */
export function LibraryRowSection({
  listId,
  title,
  libraryRooms,
  layout,
  favouriteUsernames,
  wantsInitialFocus,
  onCardFocus,
  onRequestFocusElsewhere,
  onRowFocus,
  onOpenRoom,
  onToggleFavourite,
}: LibraryRowSectionProps) {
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
      onOpenRoom(listId, usernames, index);
    },
    [listId, onOpenRoom, usernames],
  );

  const handleRoomLongPress = useCallback(
    (room: Room) => {
      onToggleFavourite(room);
    },
    [onToggleFavourite],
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
        layout={layout}
        preferredFocusIndex={preferredFocusIndex}
        favouriteUsernames={favouriteUsernames}
        onRoomPress={handleRoomPress}
        onRoomLongPress={handleRoomLongPress}
        onRoomFocus={handleCardFocus}
        onRoomBlur={handleRoomBlur}
      />
    </View>
  );
}
