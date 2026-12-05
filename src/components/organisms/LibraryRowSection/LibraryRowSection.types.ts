import type { LibraryRoom } from '../../../features/library/model/libraryLists';
import type { RoomListId } from '../../../features/player/model/playbackQueue';
import type { CardGridLayout } from '../../../features/rooms/hooks/useCardGridLayout';
import type { Room } from '../../../features/rooms/model/room';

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
