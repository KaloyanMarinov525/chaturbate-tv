import { appConfig } from '../config/env';
import { createLiveRoomsDataSource } from '../features/rooms/api/roomsDataSource';

import { createFixtureRoomsDataSource } from './fixtures/fixtureRooms';

import type { RoomsDataSource } from '../features/rooms/api/roomsDataSource';

/** The one place that decides between the live site and built-in fixtures. */
export const roomsDataSource: RoomsDataSource =
  appConfig.dataSource === 'fixtures'
    ? createFixtureRoomsDataSource()
    : createLiveRoomsDataSource(appConfig.campaignCode);
