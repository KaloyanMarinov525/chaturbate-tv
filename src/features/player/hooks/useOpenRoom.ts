import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { usePlaybackSessionStore } from '@/features/player/store/playbackSessionStore';

import type { RoomListId } from '@/features/player/model/playbackQueue';

export type OpenRoom = (listId: RoomListId, usernames: readonly string[], index: number) => void;

/** Opens the player on one room of a list; the list becomes the queue for Left/Right zapping. */
export function useOpenRoom(): OpenRoom {
  const router = useRouter();
  const startSession = usePlaybackSessionStore((state) => state.startSession);

  return useCallback(
    (listId, usernames, index) => {
      const username = usernames[index];

      if (username === undefined) {
        return;
      }

      startSession(listId, usernames, index);
      router.push({ pathname: '/player/[username]', params: { username } });
    },
    [router, startSession],
  );
}
