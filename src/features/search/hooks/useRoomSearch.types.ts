import type { Room } from '@/features/rooms/model/room.types';

export interface RoomSearch {
  /** The query the results belong to (lags typing by the debounce). */
  settledQuery: string;
  results: Room[];
  resultUsernames: string[];
  /** A username-like query with no exact live match: offer to open that room by name. */
  usernameToOpen: string | null;
}
