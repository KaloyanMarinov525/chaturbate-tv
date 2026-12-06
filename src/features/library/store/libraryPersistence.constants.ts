import type { LibraryListId } from '@/features/library/model/libraryLists.types';

/** MMKV instance holding the library (unchanged from before Redux, so saved lists carry over). */
export const LIBRARY_STORAGE_ID = 'library';

export const LIBRARY_LIST_IDS: readonly LibraryListId[] = ['favourites', 'recents'];

/** Storage key per list. */
export const LIBRARY_STORAGE_KEYS: Readonly<Record<LibraryListId, string>> = {
  favourites: 'favourites',
  recents: 'recents',
};
