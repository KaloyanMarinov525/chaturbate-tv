import type { PlaybackFailure } from '@/features/player/model/playbackErrors.types';

/** At most one silent re-resolve per room in this window; after that the error is shown. */
export const AUTO_RECOVERY_COOLDOWN_MS = 20_000;

export const STREAM_ENDED: PlaybackFailure = {
  kind: 'unknown',
  httpStatus: null,
  detail: 'The stream ended',
};
