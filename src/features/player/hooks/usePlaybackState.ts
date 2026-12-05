import { useCallback, useRef, useState } from 'react';

import { classifyPlaybackError } from '@/features/player/model/playbackErrors';

import type { PlaybackFailure, VideoErrorLike } from '@/features/player/model/playbackErrors';

/** At most one silent re-resolve per room in this window; after that the error is shown. */
export const AUTO_RECOVERY_COOLDOWN_MS = 20_000;

const STREAM_ENDED: PlaybackFailure = {
  kind: 'unknown',
  httpStatus: null,
  detail: 'The stream ended',
};

interface PlaybackSnapshot {
  requestKey: string;
  hasFirstFrame: boolean;
  isBuffering: boolean;
  failure: PlaybackFailure | null;
}

export interface PlaybackState {
  hasFirstFrame: boolean;
  isBuffering: boolean;
  failure: PlaybackFailure | null;
  handleReadyForDisplay: () => void;
  handleBuffer: (event: { isBuffering: boolean }) => void;
  handleError: (event: VideoErrorLike) => void;
  handleEnd: () => void;
}

export interface UsePlaybackStateOptions {
  /** From useResolvedStream; a new key means a fresh player and a fresh state. */
  requestKey: string;
  username: string;
  /** Re-resolves the stream (playlist URLs are single-use, so a reload needs a new one). */
  onRecover: () => void;
}

function createFreshSnapshot(requestKey: string): PlaybackSnapshot {
  return { requestKey, hasFirstFrame: false, isBuffering: true, failure: null };
}

export function usePlaybackState({
  requestKey,
  username,
  onRecover,
}: UsePlaybackStateOptions): PlaybackState {
  const [snapshot, setSnapshot] = useState(() => createFreshSnapshot(requestKey));
  const lastRecoveryRef = useRef<{ username: string; recoveredAt: number } | null>(null);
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
    ({ isBuffering }: { isBuffering: boolean }) => {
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
}
