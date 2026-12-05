import { useQuery } from '@tanstack/react-query';

import { isFeedError } from '@/features/rooms/api/feedError';
import { roomsDataSource } from '@/services/appServices';

export const ROOMS_SNAPSHOT_REFRESH_INTERVAL_MS = 2 * 60_000;

export const roomsSnapshotQueryKey = ['rooms-snapshot', roomsDataSource.mode] as const;

export interface UseRoomsSnapshotOptions {
  /** Periodic background refresh; turned off while the player covers the list. */
  autoRefresh: boolean;
  /**
   * Refetch a stale snapshot when this observer mounts (default). Screens that only read room
   * details (the player) turn it off so opening them never triggers a multi-megabyte download.
   */
  fetchOnMount?: boolean;
}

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
