import { selectLibraryRooms } from '@/features/library/store/librarySelectors';
import { useAppSelector } from '@/store/hooks';

import type { LibraryListId, LibraryRoom } from '@/features/library/model/libraryLists.types';

/** One stored list as card-ready rooms, with live status from the cached snapshot. */
export const useLibraryRooms = (listId: LibraryListId): readonly LibraryRoom[] => {
  return useAppSelector((state) => selectLibraryRooms(state, listId));
};
