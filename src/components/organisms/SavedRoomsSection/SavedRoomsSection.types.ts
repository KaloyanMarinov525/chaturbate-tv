import type { RoomListId } from '@/features/player/model/playbackQueue.types';
import type { RoomWithStatus } from '@/features/rooms/model/savedRoomList.types';

/** What a screen passes to each of its saved-room sections: the focus between its lists. */
export interface SavedRoomsFocusProps {
  wantsInitialFocus: boolean;
  onCardFocus: () => void;
  onRequestFocusElsewhere: () => void;
  /** Called with the row's top (dp within its parent) whenever one of its cards is focused. */
  onRowFocus: (rowTop: number) => void;
}

export interface SavedRoomsSectionProps extends SavedRoomsFocusProps {
  /** Names the list when a room is opened, so focus comes back to this row after the player. */
  listId: RoomListId;
  title: string;
  savedRooms: readonly RoomWithStatus[];
}
