import type { RoomCardCallback } from '@/components/molecules/RoomCard';
import type { Room } from '@/features/rooms/model/room.types';
import type { LayoutChangeEvent } from 'react-native';

export interface RoomGridProps {
  rooms: readonly Room[];
  preferredFocusIndex: number | null;
  onRoomPress: RoomCardCallback;
  onRoomLongPress?: RoomCardCallback;
  onRoomFocus?: RoomCardCallback;
  onRoomBlur?: RoomCardCallback;
  /** Where the grid is on the screen; `useGridScroll` needs it to scroll to a card. */
  onLayout?: (event: LayoutChangeEvent) => void;
}
