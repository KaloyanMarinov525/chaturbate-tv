import { useMemo } from 'react';

import { useRoomsSnapshot } from '@/features/rooms/hooks/useRoomsSnapshot';
import { normalizeUsername } from '@/features/rooms/model/room';
import { buildRoomIndex } from '@/features/rooms/model/selectors';

import type { Room } from '@/features/rooms/model/room';

/** Feed details (name, viewers, subject, thumbnail) for a room, from the cached snapshot. */
export function useRoomDetails(username: string): Room | null {
  const { data: snapshot } = useRoomsSnapshot({ autoRefresh: false, fetchOnMount: false });
  const roomIndex = useMemo(() => buildRoomIndex(snapshot?.rooms ?? []), [snapshot]);

  return roomIndex.get(normalizeUsername(username)) ?? null;
}
