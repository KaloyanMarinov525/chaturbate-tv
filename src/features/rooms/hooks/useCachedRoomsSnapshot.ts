import { useCallback } from 'react';

import { toFeedErrorData } from '@/features/rooms/api/feedError';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { refetchRoomsSnapshot } from '@/features/rooms/store/roomsSnapshotThunks';
import { useAppDispatch } from '@/store/hooks';

import type { CachedRoomsSnapshot } from './useCachedRoomsSnapshot.types';

/**
 * Read-only view of the room snapshot for everything except the screen that keeps it loaded
 * (Home): it reads the cache and never starts a download on its own; `refetch` is for an
 * explicit Retry or Refresh.
 */
export const useCachedRoomsSnapshot = (): CachedRoomsSnapshot => {
  const dispatch = useAppDispatch();
  const { data, error, isError, isFetching } =
    roomsApi.endpoints.getRoomsSnapshot.useQueryState(undefined);

  const refetch = useCallback(() => {
    void dispatch(refetchRoomsSnapshot());
  }, [dispatch]);

  return {
    data,
    error: error === undefined ? null : toFeedErrorData(error),
    isError,
    isFetching,
    isPending: data === undefined && !isError,
    refetch,
  };
};
