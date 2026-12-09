import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';

import { isAbortError } from '@/services/http/fetchWithTimeout';
import { retryAsync } from '@/utils/retryAsync';

import { isFeedError, toFeedErrorData } from './feedError';
import { ROOMS_SNAPSHOT_KEEP_UNUSED_SECONDS, ROOMS_SNAPSHOT_RETRIES } from './roomsApi.constants';

import type { FeedErrorData } from './feedError.types';
import type { RoomsApiExtra } from './roomsApi.types';
import type { RoomsSnapshot } from '@/features/rooms/model/room.types';

const isRoomsApiExtra = (extra: unknown): extra is RoomsApiExtra => {
  return typeof extra === 'object' && extra !== null && 'roomsDataSource' in extra;
};

const isRetryable = (error: unknown): boolean => {
  return !isAbortError(error) && !(isFeedError(error) && error.kind === 'config-missing');
};

/** Server data: the room snapshot, cached, polled and refetched by RTK Query. */
export const roomsApi = createApi({
  reducerPath: 'roomsApi',
  baseQuery: fakeBaseQuery<FeedErrorData>(),
  keepUnusedDataFor: ROOMS_SNAPSHOT_KEEP_UNUSED_SECONDS,
  endpoints: (build) => ({
    getRoomsSnapshot: build.query<RoomsSnapshot, void>({
      queryFn: async (_argument, { signal, extra }) => {
        if (!isRoomsApiExtra(extra)) {
          return { error: toFeedErrorData(new Error('The store has no rooms data source.')) };
        }

        try {
          const snapshot = await retryAsync(() => extra.roomsDataSource.fetchSnapshot(signal), {
            retries: ROOMS_SNAPSHOT_RETRIES,
            shouldRetry: isRetryable,
            signal,
          });

          return { data: snapshot };
        } catch (error) {
          return { error: toFeedErrorData(error) };
        }
      },
      // Thousands of rooms: skip the deep comparison with the previous snapshot.
      structuralSharing: false,
    }),
  }),
});

export const { useGetRoomsSnapshotQuery } = roomsApi;
