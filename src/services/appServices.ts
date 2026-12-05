import { appConfig } from '../config/env';
import { createLiveRoomsDataSource } from '../features/rooms/api/roomsDataSource';

import { createFixtureRoomsDataSource } from './fixtures/fixtureRooms';
import { createFixtureStreamResolver } from './fixtures/fixtureStreamResolver';
import { createStreamResolver } from './streamResolver';

import type { StreamResolver } from './streamResolver';
import type { RoomsDataSource } from '../features/rooms/api/roomsDataSource';

const isFixtureMode = appConfig.dataSource === 'fixtures';

/** The one place that decides between the live site and built-in fixtures. */
export const roomsDataSource: RoomsDataSource = isFixtureMode
  ? createFixtureRoomsDataSource()
  : createLiveRoomsDataSource(appConfig.campaignCode);

export const streamResolver: StreamResolver = isFixtureMode
  ? createFixtureStreamResolver()
  : createStreamResolver();
