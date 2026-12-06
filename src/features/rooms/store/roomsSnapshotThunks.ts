import { roomsApi } from '@/features/rooms/api/roomsApi';
import { ROOMS_SNAPSHOT_STALE_SECONDS } from '@/features/rooms/api/roomsApi.constants';

import { selectIsRoomsSnapshotUninitialized } from './roomsSelectors';

import type { AppThunk } from '@/store/store.types';

/** Fetches the snapshot again now (Retry, Refresh); joins a download already in flight. */
export const refetchRoomsSnapshot = () =>
  roomsApi.endpoints.getRoomsSnapshot.initiate(undefined, { forceRefetch: true, subscribe: false });

/**
 * Back in the foreground: fetches the snapshot again when it is older than the stale time. Does
 * nothing before anything has asked for it, so it never starts the first download itself.
 */
export const refetchStaleRoomsSnapshot = (): AppThunk => (dispatch, getState) => {
  if (selectIsRoomsSnapshotUninitialized(getState())) {
    return;
  }

  void dispatch(
    roomsApi.endpoints.getRoomsSnapshot.initiate(undefined, {
      forceRefetch: ROOMS_SNAPSHOT_STALE_SECONDS,
      subscribe: false,
    }),
  );
};
