import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';

export interface LibraryState {
  favourites: readonly LibraryEntry[];
  recents: readonly LibraryEntry[];
}
