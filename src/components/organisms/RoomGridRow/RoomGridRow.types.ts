import type { RoomCardCallback } from '@/components/molecules/RoomCard';
import type { GridRow } from '@/features/rooms/model/gridRows.types';
import type { RenderedRows } from '@/features/rooms/model/renderedRows.types';
import type { Room } from '@/features/rooms/model/room.types';

export interface RoomGridRowProps {
  row: GridRow<Room>;
  /** Shared by all rows of one grid. */
  renderedRows: RenderedRows;
  preferredFocusIndex: number | null;
  onRoomPress: RoomCardCallback;
  onRoomLongPress?: RoomCardCallback;
  onRoomFocus?: RoomCardCallback;
  onRoomBlur?: RoomCardCallback;
}
