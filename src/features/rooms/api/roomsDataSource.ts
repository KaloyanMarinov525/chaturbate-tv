import { FeedError } from './feedError';
import { fetchOnlineRoomsSnapshot } from './onlineRoomsClient';

import type { DataSourceMode } from '@/config/env';
import type { RoomsSnapshot } from '@/features/rooms/model/room';

/** Where room snapshots come from: the live affiliate feed or built-in fixtures. */
export interface RoomsDataSource {
  readonly mode: DataSourceMode;
  fetchSnapshot(signal?: AbortSignal): Promise<RoomsSnapshot>;
}

export function createLiveRoomsDataSource(campaignCode: string | null): RoomsDataSource {
  return {
    mode: 'live',
    fetchSnapshot: (signal) => {
      if (campaignCode === null) {
        return Promise.reject(
          new FeedError(
            'config-missing',
            'No affiliate campaign code configured. Set EXPO_PUBLIC_CHATURBATE_CAMPAIGN in .env and rebuild.',
          ),
        );
      }

      return fetchOnlineRoomsSnapshot({ campaignCode, signal });
    },
  };
}
