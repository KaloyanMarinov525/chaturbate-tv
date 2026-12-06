import { selectUsernames, selectVisibleRooms } from '@/features/home/model/visibleRooms';
import { useRoomFiltersStore } from '@/features/home/store/roomFiltersStore';
import { useCachedRoomsSnapshot } from '@/features/rooms/hooks/useCachedRoomsSnapshot';
import { EMPTY_ROOMS } from '@/features/rooms/model/room.constants';

import type { VisibleRooms } from './useVisibleRooms.types';

/** Home's filtered rooms. Memoised across callers, so any component can read them for free. */
export function useVisibleRooms(): VisibleRooms {
  const { data: snapshot } = useCachedRoomsSnapshot();
  const filters = useRoomFiltersStore((state) => state.filters);
  const visibleRooms = selectVisibleRooms(snapshot?.rooms ?? EMPTY_ROOMS, filters);

  return { visibleRooms, visibleUsernames: selectUsernames(visibleRooms) };
}
