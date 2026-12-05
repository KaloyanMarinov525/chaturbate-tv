import type { LibraryRoom } from '../../../features/library/model/libraryLists';
import type { CardGridLayout } from '../../../features/rooms/hooks/useCardGridLayout';
import type { RoomCardCallback } from '../../molecules/RoomCard';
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
