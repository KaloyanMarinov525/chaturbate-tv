import type { apiFeedPageSchema, apiRoomSchema } from './onlineRoomsSchema';
import type * as zod from 'zod';

export type ApiRoom = zod.infer<typeof apiRoomSchema>;

export type ApiFeedPage = zod.infer<typeof apiFeedPageSchema>;
