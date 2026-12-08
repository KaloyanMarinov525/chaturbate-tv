import type { RoomCardCallback } from '@/components/molecules/RoomCard';
import type { Room } from '@/features/rooms/model/room.types';
import type { Ref } from 'react';

export interface RoomGridHandle {
  /**
   * Top of the row holding `itemIndex`, in dp from the top of the grid's parent: the position
   * ScreenScroll's `scrollToPosition` takes.
   */
  getItemTop: (itemIndex: number) => number;
}

export interface RoomGridProps {
  ref?: Ref<RoomGridHandle>;
  rooms: readonly Room[];
  preferredFocusIndex: number | null;
  onRoomPress: RoomCardCallback;
  onRoomLongPress?: RoomCardCallback;
  onRoomFocus?: RoomCardCallback;
  onRoomBlur?: RoomCardCallback;
}
