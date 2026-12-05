import { useMemo, useSyncExternalStore } from 'react';

import { toLibraryEntry } from '@/features/library/model/libraryEntry';
import {
  containsUsername,
  recordRecentEntry,
  toggleEntry,
} from '@/features/library/model/libraryLists';
import { favouritesList, recentsList } from '@/features/library/store/libraryStores';
import { showToast } from '@/features/toast/store/toastStore';
import { HEART_GLYPH } from '@/theme/glyphs';

import type { LibraryEntry } from '@/features/library/model/libraryEntry';
import type { PersistedEntryList } from '@/features/library/store/persistedEntryList';
import type { Room } from '@/features/rooms/model/room';

function useEntryList(list: PersistedEntryList): readonly LibraryEntry[] {
  return useSyncExternalStore(list.subscribe, list.getSnapshot);
}

export function useFavouriteEntries(): readonly LibraryEntry[] {
  return useEntryList(favouritesList);
}

export function useRecentEntries(): readonly LibraryEntry[] {
  return useEntryList(recentsList);
}

export function useFavouriteUsernames(): ReadonlySet<string> {
  const favourites = useFavouriteEntries();

  return useMemo(() => new Set(favourites.map((entry) => entry.username)), [favourites]);
}

/** Toggles a favourite and reports the new state (true = now a favourite). */
export function toggleFavourite(entry: LibraryEntry): boolean {
  const wasFavourite = containsUsername(favouritesList.getSnapshot(), entry.username);

  favouritesList.update((entries) => toggleEntry(entries, entry));

  return !wasFavourite;
}

/** Toggle with on-screen confirmation (long-press OK has no other visible feedback). */
export function toggleFavouriteWithToast(entry: LibraryEntry): boolean {
  const isFavourite = toggleFavourite(entry);

  showToast(
    isFavourite
      ? `${HEART_GLYPH} ${entry.displayName} added to favourites`
      : `${entry.displayName} removed from favourites`,
  );

  return isFavourite;
}

/** Long-press handler for room cards: toggles the room as a favourite, with a toast. */
export function toggleFavouriteRoom(room: Room): void {
  toggleFavouriteWithToast(toLibraryEntry(room, Date.now()));
}

export function recordRecentlyWatched(entry: LibraryEntry): void {
  recentsList.update((entries) => recordRecentEntry(entries, entry));
}
