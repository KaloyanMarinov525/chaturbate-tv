import type { LiveStatus } from '@/features/rooms/model/liveStatus.types';
import type { Room } from '@/features/rooms/model/room.types';

/** The two stored lists: favourites and recently watched. */
export type LibraryListId = 'favourites' | 'recents';

export interface LibraryRoom {
  room: Room;
  liveStatus: LiveStatus;
}
