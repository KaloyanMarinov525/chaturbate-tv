import { useMemo } from 'react';

import { toLibraryRooms } from '@/features/library/model/libraryLists';
import { useRoomIndex } from '@/features/rooms/hooks/useRoomIndex';

import { useLibraryEntries } from './useLibrary';

import type { LibraryListId, LibraryRoom } from '@/features/library/model/libraryLists.types';

/**
 * One stored list as card-ready rooms, with live status from the cached snapshot (unknown before
 * it loads). Read-only: `useLibraryFeedSync` keeps the stored entries current.
 */
export function useLibraryRooms(listId: LibraryListId): readonly LibraryRoom[] {
  const entries = useLibraryEntries(listId);
  const roomIndex = useRoomIndex();

  return useMemo(() => toLibraryRooms(entries, roomIndex), [entries, roomIndex]);
}
