import { combineSlices } from '@reduxjs/toolkit';

import { favouritesSlice } from '@/features/favourites/store/favouritesSlice';
import { roomFiltersSlice } from '@/features/home/store/roomFiltersSlice';
import { playbackSessionSlice } from '@/features/player/store/playbackSessionSlice';
import { recentsSlice } from '@/features/recents/store/recentsSlice';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { toastSlice } from '@/features/toast/store/toastSlice';

/** Every slice of app state, plus the RTK Query cache for server data. */
export const rootReducer = combineSlices(
  roomFiltersSlice,
  favouritesSlice,
  recentsSlice,
  playbackSessionSlice,
  toastSlice,
  roomsApi,
);
