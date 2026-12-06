import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';

export type Listener = () => void;

/** An external store (for useSyncExternalStore) holding one persisted list of library entries. */
export interface PersistedEntryList {
  /** Stable between changes, as useSyncExternalStore requires. */
  getSnapshot: () => readonly LibraryEntry[];
  subscribe: (listener: Listener) => () => void;
  update: (updater: (entries: readonly LibraryEntry[]) => readonly LibraryEntry[]) => void;
}
