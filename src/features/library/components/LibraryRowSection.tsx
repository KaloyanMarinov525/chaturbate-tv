import { useCallback, useMemo, useRef } from 'react';

import { useListFocusRestore } from '../../rooms/hooks/useListFocusRestore';

import { LibraryRow } from './LibraryRow';

import type { LibraryRowHandle } from './LibraryRow';
import type { RoomListId } from '../../player/model/playbackQueue';
import type { CardGridLayout } from '../../rooms/hooks/useCardGridLayout';
import type { Room } from '../../rooms/model/room';
import type { LibraryRoom } from '../model/libraryLists';

export interface LibraryRowSectionProps {
  listId: Extract<RoomListId, 'favourites' | 'recents'>;
  title: string;
  libraryRooms: readonly LibraryRoom[];
  layout: CardGridLayout;
  favouriteUsernames: ReadonlySet<string>;
  wantsInitialFocus: boolean;
  onCardFocus: () => void;
  onRestoreFailed: () => void;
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
  onRestoreFailed,
  onOpenRoom,
  onToggleFavourite,
}: LibraryRowSectionProps) {
  const rowRef = useRef<LibraryRowHandle>(null);
  const usernames = useMemo(() => libraryRooms.map(({ room }) => room.username), [libraryRooms]);

  const scrollToIndex = useCallback((index: number) => {
    rowRef.current?.scrollToIndex(index);
  }, []);

  const { preferredFocusIndex, handleRoomFocus } = useListFocusRestore({
    listId,
    usernames,
    scrollToIndex,
    wantsInitialFocus,
    onCardFocus,
    onRestoreFailed,
  });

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
    <LibraryRow
      ref={rowRef}
      title={title}
      libraryRooms={libraryRooms}
      layout={layout}
      preferredFocusIndex={preferredFocusIndex}
      favouriteUsernames={favouriteUsernames}
      onRoomPress={handleRoomPress}
      onRoomLongPress={handleRoomLongPress}
      onRoomFocus={handleRoomFocus}
    />
  );
}
