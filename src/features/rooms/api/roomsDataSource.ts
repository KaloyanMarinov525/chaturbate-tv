import { fetchOnlineRoomsSnapshot } from './onlineRoomsClient';

import type { RoomsDataSource, RoomsDataSourceOptions } from './roomsDataSource.types';

/** Without a campaign code every fetch fails with `config-missing`, which Home explains. */
export const createRoomsDataSource = ({
  origin,
  campaignCode,
}: RoomsDataSourceOptions): RoomsDataSource => {
  return {
    fetchSnapshot: (signal) => fetchOnlineRoomsSnapshot({ origin, campaignCode, signal }),
  };
};
