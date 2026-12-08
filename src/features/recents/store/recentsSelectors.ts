import { createSelector } from '@reduxjs/toolkit';

import { addLiveStatus } from '@/features/rooms/model/savedRoomList';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';

import { selectRecents } from './recentsSlice';

/** Recents as card-ready rooms, with live status from the snapshot (unknown before it loads). */
export const selectRecentRooms = createSelector([selectRecents, selectRoomIndex], addLiveStatus);
