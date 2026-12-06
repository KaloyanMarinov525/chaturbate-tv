import { usePlaybackSessionStore } from '@/features/player/store/playbackSessionStore';

import type { QueuePosition } from '@/features/player/model/playbackQueue.types';

/** Position of the open room in the playback queue, or null when there is no queue. */
export const useQueuePosition = (): QueuePosition | null => {
  const currentIndex = usePlaybackSessionStore((state) => state.currentIndex);
  const queueLength = usePlaybackSessionStore((state) => state.queue.length);

  return currentIndex >= 0 && queueLength > 0 ? { index: currentIndex, total: queueLength } : null;
};
