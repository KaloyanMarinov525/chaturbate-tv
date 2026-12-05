import type { RoomCardCallback } from '../../rooms/components/RoomCard.types';
import type { CardGridLayout } from '../../rooms/hooks/useCardGridLayout';
import type { LibraryRoom } from '../model/libraryLists';
import type { Ref } from 'react';

export interface LibraryRowHandle {
  scrollToIndex: (index: number) => void;
}

export interface LibraryRowProps {
  ref?: Ref<LibraryRowHandle>;
  title: string;
  libraryRooms: readonly LibraryRoom[];
  layout: CardGridLayout;
  preferredFocusIndex: number | null;
  favouriteUsernames: ReadonlySet<string>;
  onRoomPress: RoomCardCallback;
  onRoomLongPress: RoomCardCallback;
  onRoomFocus: RoomCardCallback;
  onRoomBlur: RoomCardCallback;
}
