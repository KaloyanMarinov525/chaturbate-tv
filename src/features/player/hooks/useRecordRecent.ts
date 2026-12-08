import { useEffect, useEffectEvent } from 'react';

import { recentRecorded } from '@/features/recents/store/recentsSlice';
import { createSavedRoom } from '@/features/rooms/model/savedRoom';
import { useAppDispatch } from '@/store/hooks';

import { useRoomDetails } from './useRoomDetails';

import type { UseRecordRecentOptions } from './useRecordRecent.types';

/** Adds the room on screen to the recently watched ones once playback starts. */
export function useRecordRecent({
  username,
  hasStartedPlaying,
  playbackKey,
}: UseRecordRecentOptions): void {
  // Feed details when the room is in the snapshot (search can open rooms that are not).
  const room = useRoomDetails(username);
  const dispatch = useAppDispatch();

  const recordWatched = useEffectEvent(() => {
    dispatch(recentRecorded(createSavedRoom(username, room, Date.now())));
  });

  useEffect(() => {
    if (hasStartedPlaying) {
      recordWatched();
    }
  }, [hasStartedPlaying, playbackKey]);
}
