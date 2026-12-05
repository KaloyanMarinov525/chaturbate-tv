import { createMmkvKeyValueStore } from '../../../services/storage/mmkvKeyValueStore';

import { createPersistedEntryList } from './persistedEntryList';

const libraryStorage = createMmkvKeyValueStore('library');

export const favouritesList = createPersistedEntryList(libraryStorage, 'favourites');

export const recentsList = createPersistedEntryList(libraryStorage, 'recents');
