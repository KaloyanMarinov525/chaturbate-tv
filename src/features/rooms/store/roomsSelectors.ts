import { createSelector } from '@reduxjs/toolkit';

import { roomsApi } from '@/features/rooms/api/roomsApi';
import { EMPTY_ROOMS } from '@/features/rooms/model/room.constants';
import { buildRoomIndex } from '@/features/rooms/model/selectors';

const selectRoomsSnapshotResult = roomsApi.endpoints.getRoomsSnapshot.select();

/** The cached snapshot, or undefined before the first one loads. */
export const selectRoomsSnapshot = createSelector(
  [selectRoomsSnapshotResult],
  (result) => result.data,
);

/** True until anything has asked for the snapshot (no request, no data, no error). */
export const selectIsRoomsSnapshotUninitialized = createSelector(
  [selectRoomsSnapshotResult],
  (result) => result.isUninitialized,
);

export const selectSnapshotRooms = createSelector(
  [selectRoomsSnapshot],
  (snapshot) => snapshot?.rooms ?? EMPTY_ROOMS,
);

/** Live rooms by username, built once per snapshot; null before the first one loads. */
export const selectRoomIndex = createSelector([selectRoomsSnapshot], (snapshot) =>
  snapshot ? buildRoomIndex(snapshot.rooms) : null,
);
