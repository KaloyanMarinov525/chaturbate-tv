import {
  decodeLibraryDocument,
  encodeLibraryDocument,
} from '@/features/library/model/libraryLists';

import { LIBRARY_LIST_IDS, LIBRARY_STORAGE_KEYS } from './libraryPersistence.constants';

import type { LibraryState } from './librarySlice.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';

/** Both saved lists; missing or unreadable data gives an empty list, never a crash. */
export const loadLibraryState = (storage: KeyValueStore): LibraryState => {
  return {
    favourites: decodeLibraryDocument(storage.getString(LIBRARY_STORAGE_KEYS.favourites)),
    recents: decodeLibraryDocument(storage.getString(LIBRARY_STORAGE_KEYS.recents)),
  };
};

/** Saves the lists that changed between two states; an unchanged list is not written. */
export const saveLibraryChanges = (
  previous: LibraryState,
  next: LibraryState,
  storage: KeyValueStore,
): void => {
  for (const listId of LIBRARY_LIST_IDS) {
    if (previous[listId] !== next[listId]) {
      storage.setString(LIBRARY_STORAGE_KEYS[listId], encodeLibraryDocument(next[listId]));
    }
  }
};
