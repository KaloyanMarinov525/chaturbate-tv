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
  onRequestFocusElsewhere: () => void;
  /** Called with the row's top (dp within the screen header) whenever one of its cards is focused. */
  onRowFocus: (rowTop: number) => void;
  onOpenRoom: (listId: RoomListId, usernames: readonly string[], index: number) => void;
  onToggleFavourite: (room: Room) => void;
}
