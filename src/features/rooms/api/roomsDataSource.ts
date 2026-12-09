import { FeedError } from './feedError';
import { fetchOnlineRoomsSnapshot } from './onlineRoomsClient';

import type { RoomsDataSource } from './roomsDataSource.types';

export const createLiveRoomsDataSource = (campaignCode: string | null): RoomsDataSource => {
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
};
