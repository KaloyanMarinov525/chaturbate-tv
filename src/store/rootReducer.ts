import { combineSlices } from '@reduxjs/toolkit';

import { roomFiltersSlice } from '@/features/home/store/roomFiltersSlice';
import { librarySlice } from '@/features/library/store/librarySlice';
import { playbackSessionSlice } from '@/features/player/store/playbackSessionSlice';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { toastSlice } from '@/features/toast/store/toastSlice';

/** Every slice of app state, plus the RTK Query cache for server data. */
export const rootReducer = combineSlices(
  roomFiltersSlice,
  librarySlice,
  playbackSessionSlice,
  toastSlice,
  roomsApi,
);
