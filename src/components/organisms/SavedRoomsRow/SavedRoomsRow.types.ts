import type { RoomCardCallback } from '@/components/molecules/RoomCard';
import type { RoomWithStatus } from '@/features/rooms/model/savedRoomList.types';
import type { Ref } from 'react';

export interface SavedRoomsRowHandle {
  scrollToIndex: (index: number) => void;
}

export interface SavedRoomsRowProps {
  ref?: Ref<SavedRoomsRowHandle>;
  title: string;
  savedRooms: readonly RoomWithStatus[];
  preferredFocusIndex: number | null;
  onRoomPress: RoomCardCallback;
  onRoomLongPress: RoomCardCallback;
  onRoomFocus: RoomCardCallback;
  onRoomBlur: RoomCardCallback;
}
