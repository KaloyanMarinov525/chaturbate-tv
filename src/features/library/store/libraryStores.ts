import { createMmkvKeyValueStore } from '@/services/storage/mmkvKeyValueStore';

import { createPersistedEntryList } from './persistedEntryList';

import type { PersistedEntryList } from './persistedEntryList.types';
import type { LibraryListId } from '@/features/library/model/libraryLists.types';

const libraryStorage = createMmkvKeyValueStore('library');

export const favouritesList = createPersistedEntryList(libraryStorage, 'favourites');

export const recentsList = createPersistedEntryList(libraryStorage, 'recents');

export function getLibraryList(listId: LibraryListId): PersistedEntryList {
  return listId === 'favourites' ? favouritesList : recentsList;
}
