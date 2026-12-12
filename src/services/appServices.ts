import { env } from '@/config/env';
import { createRoomsDataSource } from '@/features/rooms/api/roomsDataSource';

import { createStreamResolver } from './streamResolver';

/** Both talk to EXPO_PUBLIC_SITE_ORIGIN: the real site, or the mock site (`npm run mock-site`). */
export const roomsDataSource = createRoomsDataSource({
  origin: env.EXPO_PUBLIC_SITE_ORIGIN,
  campaignCode: env.EXPO_PUBLIC_CHATURBATE_CAMPAIGN ?? '',
});

export const streamResolver = createStreamResolver({ origin: env.EXPO_PUBLIC_SITE_ORIGIN });
