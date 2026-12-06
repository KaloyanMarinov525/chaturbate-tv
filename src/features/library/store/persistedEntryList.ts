import {
  decodeLibraryDocument,
  encodeLibraryDocument,
} from '@/features/library/model/libraryLists';

import type { Listener, PersistedEntryList } from './persistedEntryList.types';
import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';

export function createPersistedEntryList(store: KeyValueStore, key: string): PersistedEntryList {
  let entries: readonly LibraryEntry[] | null = null;
  const listeners = new Set<Listener>();

  // Read lazily so the first access (not module import) pays for the storage read.
  const getSnapshot = () => {
    entries ??= decodeLibraryDocument(store.getString(key));

    return entries;
  };

  return {
    getSnapshot,
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    update: (updater) => {
      const currentEntries = getSnapshot();
      const nextEntries = updater(currentEntries);

      if (nextEntries === currentEntries) {
        return;
      }

      entries = nextEntries;
      store.setString(key, encodeLibraryDocument(nextEntries));
      listeners.forEach((listener) => {
        listener();
      });
    },
  };
}
