import { applyRoomFilters } from '@/features/rooms/model/selectors';
import { memoizeLast } from '@/shared/memoizeLast';

import type { Room } from '@/features/rooms/model/room.types';

/** The rooms Home shows for the current filters; shared by every reader of the same inputs. */
export const selectVisibleRooms = memoizeLast(applyRoomFilters);

export const selectUsernames = memoizeLast((rooms: readonly Room[]) =>
  rooms.map((room) => room.username),
);
