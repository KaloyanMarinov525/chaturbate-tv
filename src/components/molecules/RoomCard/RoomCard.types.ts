import type { LiveStatus } from '@/features/rooms/model/liveStatus.types';
import type { Room } from '@/features/rooms/model/room.types';

export type RoomCardCallback = (room: Room, index: number) => void;

export interface RoomCardProps {
  room: Room;
  /** Position in the list the card belongs to; passed back through every callback. */
  index: number;
  width: number;
  isFavourite?: boolean;
  /**
   * Favourites/recents rows show offline rooms greyed out and hide the viewer pill until the feed
   * has loaded ('unknown'); the grid only contains live rooms.
   */
  liveStatus?: LiveStatus;
  hasTVPreferredFocus?: boolean;
  /** Up leaves focus on this card, e.g. while the row above it is not rendered yet. */
  blocksFocusUp?: boolean;
  onPress: RoomCardCallback;
  onLongPress?: RoomCardCallback;
  onFocus?: RoomCardCallback;
  onBlur?: RoomCardCallback;
}
