import { useMemo, useSyncExternalStore } from 'react';

import { HEART_GLYPH } from '../../../ui/glyphs';
import { showToast } from '../../../ui/toast/toastStore';
import { containsUsername, recordRecentEntry, toggleEntry } from '../model/libraryLists';
import { favouritesList, recentsList } from '../store/libraryStores';

import type { LibraryEntry } from '../model/libraryEntry';
import type { PersistedEntryList } from '../store/persistedEntryList';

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

export function recordRecentlyWatched(entry: LibraryEntry): void {
  recentsList.update((entries) => recordRecentEntry(entries, entry));
}
