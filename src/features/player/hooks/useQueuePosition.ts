import { selectQueuePosition } from '@/features/player/store/playbackSessionSelectors';
import { useAppSelector } from '@/store/hooks';

import type { QueuePosition } from '@/features/player/model/playbackQueue.types';

/** Position of the open room in the playback queue, or null when there is no queue. */
export const useQueuePosition = (): QueuePosition | null => {
  return useAppSelector(selectQueuePosition);
};
