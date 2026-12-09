import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { sessionStarted } from '@/features/player/store/playbackSessionSlice';
import { useAppDispatch } from '@/store/hooks';

import type { OpenRoom } from './useOpenRoom.types';

/** Opens the player on one room of a list; the list becomes the queue for Left/Right zapping. */
export const useOpenRoom = (): OpenRoom => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  return useCallback(
    (listId, usernames, index) => {
      const username = usernames[index];

      if (username === undefined) {
        return;
      }

      dispatch(sessionStarted({ listId, usernames, index }));
      router.push({ pathname: '/player/[username]', params: { username } });
    },
    [dispatch, router],
  );
};
