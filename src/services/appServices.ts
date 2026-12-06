import { env } from '@/config/env';
import { createLiveRoomsDataSource } from '@/features/rooms/api/roomsDataSource';

import { createFixtureRoomsDataSource } from './fixtures/fixtureRooms';
import { createFixtureStreamResolver } from './fixtures/fixtureStreamResolver';
import { createStreamResolver } from './streamResolver';

import type { StreamResolver } from './streamResolver.types';
import type { RoomsDataSource } from '@/features/rooms/api/roomsDataSource.types';

const isFixtureMode = env.EXPO_PUBLIC_DATA_SOURCE === 'fixtures';

/** The one place that decides between the live site and built-in fixtures. */
export const roomsDataSource: RoomsDataSource = isFixtureMode
  ? createFixtureRoomsDataSource()
  : createLiveRoomsDataSource(env.EXPO_PUBLIC_CHATURBATE_CAMPAIGN ?? null);

export const streamResolver: StreamResolver = isFixtureMode
  ? createFixtureStreamResolver()
  : createStreamResolver();
