import {
  decodeLibraryDocument,
  encodeLibraryDocument,
} from '@/features/library/model/libraryLists';

import type { LibraryEntry } from '@/features/library/model/libraryEntry';
import type { KeyValueStore } from '@/services/storage/keyValueStore';

type Listener = () => void;

/** An external store (for useSyncExternalStore) holding one persisted list of library entries. */
export interface PersistedEntryList {
  /** Stable between changes, as useSyncExternalStore requires. */
  getSnapshot: () => readonly LibraryEntry[];
  subscribe: (listener: Listener) => () => void;
  update: (updater: (entries: readonly LibraryEntry[]) => readonly LibraryEntry[]) => void;
}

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
