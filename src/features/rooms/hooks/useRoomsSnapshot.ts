import { useQuery } from '@tanstack/react-query';

import { isFeedError } from '@/features/rooms/api/feedError';
import { roomsDataSource } from '@/services/appServices';

import { ROOMS_SNAPSHOT_REFRESH_INTERVAL_MS } from './useRoomsSnapshot.constants';

import type { UseRoomsSnapshotOptions } from './useRoomsSnapshot.types';

export const roomsSnapshotQueryKey = ['rooms-snapshot', roomsDataSource.mode] as const;

export function useRoomsSnapshot({ autoRefresh, fetchOnMount = true }: UseRoomsSnapshotOptions) {
  return useQuery({
    queryKey: roomsSnapshotQueryKey,
    queryFn: ({ signal }) => roomsDataSource.fetchSnapshot(signal),
    refetchInterval: autoRefresh ? ROOMS_SNAPSHOT_REFRESH_INTERVAL_MS : false,
    refetchOnMount: fetchOnMount,
    refetchIntervalInBackground: false,
    // A snapshot can hold thousands of rooms; skip React Query's deep structural comparison.
    structuralSharing: false,
    retry: (failureCount, error) => {
      if (isFeedError(error) && error.kind === 'config-missing') {
        return false;
      }

      return failureCount < 2;
    },
  });
}
