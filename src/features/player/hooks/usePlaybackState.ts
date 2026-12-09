import { useCallback, useRef, useState } from 'react';

import { classifyPlaybackError } from '@/features/player/model/playbackErrors';

import { AUTO_RECOVERY_COOLDOWN_MS, STREAM_ENDED } from './usePlaybackState.constants';

import type {
  BufferEvent,
  PlaybackSnapshot,
  PlaybackState,
  RecoveryAttempt,
  UsePlaybackStateOptions,
} from './usePlaybackState.types';
import type { VideoErrorLike } from '@/features/player/model/playbackErrors.types';

const createFreshSnapshot = (requestKey: string): PlaybackSnapshot => {
  return { requestKey, hasFirstFrame: false, isBuffering: true, failure: null };
};

export const usePlaybackState = ({
  requestKey,
  username,
  onRecover,
}: UsePlaybackStateOptions): PlaybackState => {
  const [snapshot, setSnapshot] = useState(() => createFreshSnapshot(requestKey));
  const lastRecoveryRef = useRef<RecoveryAttempt | null>(null);
  const current = snapshot.requestKey === requestKey ? snapshot : createFreshSnapshot(requestKey);

  const update = useCallback(
    (patch: Partial<Omit<PlaybackSnapshot, 'requestKey'>>) => {
      setSnapshot((previous) => ({
        ...(previous.requestKey === requestKey ? previous : createFreshSnapshot(requestKey)),
        ...patch,
      }));
    },
    [requestKey],
  );

  const tryAutoRecover = useCallback((): boolean => {
    const now = Date.now();
    const lastRecovery = lastRecoveryRef.current;

    if (
      lastRecovery?.username === username &&
      now - lastRecovery.recoveredAt < AUTO_RECOVERY_COOLDOWN_MS
    ) {
      return false;
    }

    lastRecoveryRef.current = { username, recoveredAt: now };
    onRecover();

    return true;
  }, [onRecover, username]);

  const handleError = useCallback(
    (event: VideoErrorLike) => {
      const failure = classifyPlaybackError(event);

      if (failure.kind === 'behind-live-window') {
        // react-native-video seeks back to the live edge by itself.
        return;
      }

      if (failure.kind === 'http-status' && tryAutoRecover()) {
        return;
      }

      update({ failure, isBuffering: false });
    },
    [tryAutoRecover, update],
  );

  const handleEnd = useCallback(() => {
    // Live playlists only end when the broadcast stops; a fresh lookup tells us the new status.
    if (!tryAutoRecover()) {
      update({ failure: STREAM_ENDED, isBuffering: false });
    }
  }, [tryAutoRecover, update]);

  const handleBuffer = useCallback(
    ({ isBuffering }: BufferEvent) => {
      update({ isBuffering });
    },
    [update],
  );

  const handleReadyForDisplay = useCallback(() => {
    update({ hasFirstFrame: true, isBuffering: false });
  }, [update]);

  return {
    hasFirstFrame: current.hasFirstFrame,
    isBuffering: current.isBuffering,
    failure: current.failure,
    handleReadyForDisplay,
    handleBuffer,
    handleError,
    handleEnd,
  };
};
