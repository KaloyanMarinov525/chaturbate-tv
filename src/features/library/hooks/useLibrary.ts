import { useCallback } from 'react';

import { selectFavouriteUsernames } from '@/features/library/store/librarySelectors';
import { selectLibraryEntries } from '@/features/library/store/librarySlice';
import { toggleFavouriteRoom } from '@/features/library/store/libraryThunks';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { LibraryListId } from '@/features/library/model/libraryLists.types';
import type { Room } from '@/features/rooms/model/room.types';

export const useLibraryEntries = (listId: LibraryListId): readonly LibraryEntry[] => {
  return useAppSelector((state) => selectLibraryEntries(state, listId));
};

export const useFavouriteUsernames = (): ReadonlySet<string> => {
  return useAppSelector(selectFavouriteUsernames);
};

/** Long-press handler for room cards: toggles the room as a favourite, with a toast. */
export const useToggleFavouriteRoom = (): ((room: Room) => void) => {
  const dispatch = useAppDispatch();

  return useCallback(
    (room: Room) => {
      dispatch(toggleFavouriteRoom(room));
    },
    [dispatch],
  );
};
