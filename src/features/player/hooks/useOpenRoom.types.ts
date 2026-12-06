import type { RoomListId } from '@/features/player/model/playbackQueue.types';

export type OpenRoom = (listId: RoomListId, usernames: readonly string[], index: number) => void;
