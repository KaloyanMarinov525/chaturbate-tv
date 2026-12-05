import type { LiveStatus } from '../model/liveStatus';
import type { Room } from '../model/room';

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
  onPress: RoomCardCallback;
  onLongPress?: RoomCardCallback;
  onFocus?: RoomCardCallback;
  onBlur?: RoomCardCallback;
}

export interface BadgeProps {
  label: string;
  tone?: 'neutral' | 'favourite';
}
