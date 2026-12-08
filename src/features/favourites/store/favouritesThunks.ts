import { isFavourite } from '@/features/favourites/model/favourites';
import { toastShown } from '@/features/toast/store/toastSlice';
import { HEART_GLYPH } from '@/theme/glyphs.constants';

import { favouriteToggled, selectFavourites } from './favouritesSlice';

import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';
import type { AppThunk } from '@/store/store.types';

/**
 * Adds or removes a favourite and confirms it with a toast (long-press OK has no other visible
 * feedback). Returns true when the room is now a favourite.
 */
export const toggleFavouriteWithToast =
  (savedRoom: SavedRoom): AppThunk<boolean> =>
  (dispatch, getState) => {
    const wasFavourite = isFavourite(selectFavourites(getState()), savedRoom.username);

    dispatch(favouriteToggled(savedRoom));
    dispatch(
      toastShown(
        wasFavourite
          ? `${savedRoom.username} removed from favourites`
          : `${HEART_GLYPH} ${savedRoom.username} added to favourites`,
      ),
    );

    return !wasFavourite;
  };
