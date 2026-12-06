import { toLibraryEntry } from '@/features/library/model/libraryEntry';
import { containsUsername, refreshEntriesFromFeed } from '@/features/library/model/libraryLists';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';
import { toastShown } from '@/features/toast/store/toastSlice';
import { HEART_GLYPH } from '@/theme/glyphs.constants';

import { entriesRefreshed, favouriteToggled, librarySlice } from './librarySlice';

import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { Room } from '@/features/rooms/model/room.types';
import type { AppThunk } from '@/store/store.types';

/**
 * Adds or removes a favourite and confirms it with a toast (long-press OK has no other visible
 * feedback). Returns true when the room is now a favourite.
 */
export const toggleFavourite =
  (entry: LibraryEntry): AppThunk<boolean> =>
  (dispatch, getState) => {
    const { favourites } = librarySlice.selectSlice(getState());
    const wasFavourite = containsUsername(favourites, entry.username);

    dispatch(favouriteToggled(entry));
    dispatch(
      toastShown(
        wasFavourite
          ? `${entry.username} removed from favourites`
          : `${HEART_GLYPH} ${entry.username} added to favourites`,
      ),
    );

    return !wasFavourite;
  };

/** Long-press handler for room cards: toggles the room as a favourite, with a toast. */
export const toggleFavouriteRoom =
  (room: Room): AppThunk =>
  (dispatch) => {
    dispatch(toggleFavourite(toLibraryEntry(room, Date.now())));
  };

/**
 * Refreshes stored thumbnails from the current snapshot so offline cards look current. Dispatches
 * nothing when no entry changed (so nothing is saved).
 */
export const syncLibraryWithFeed = (): AppThunk => (dispatch, getState) => {
  const state = getState();
  const roomIndex = selectRoomIndex(state);

  if (roomIndex === null) {
    return;
  }

  const library = librarySlice.selectSlice(state);
  const favourites = refreshEntriesFromFeed(library.favourites, roomIndex);
  const recents = refreshEntriesFromFeed(library.recents, roomIndex);

  if (favourites !== library.favourites || recents !== library.recents) {
    dispatch(entriesRefreshed({ favourites, recents }));
  }
};
