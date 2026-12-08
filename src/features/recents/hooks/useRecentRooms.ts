import { selectRecentRooms } from '@/features/recents/store/recentsSelectors';
import { useAppSelector } from '@/store/hooks';

import type { RoomWithStatus } from '@/features/rooms/model/savedRoomList.types';

/** Recently watched rooms, card-ready, with live status from the cached snapshot. */
export function useRecentRooms(): readonly RoomWithStatus[] {
  return useAppSelector(selectRecentRooms);
}
