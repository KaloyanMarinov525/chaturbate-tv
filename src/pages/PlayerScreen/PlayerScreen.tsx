import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { useDebounce } from 'use-debounce';

import { Screen } from '@/components/atoms/Screen';
import { PlayerOverlay } from '@/components/organisms/PlayerOverlay';
import { PlayerStage } from '@/components/organisms/PlayerStage';
import { PlayerStatusView } from '@/components/organisms/PlayerStatusView';
import { useOverlayVisibility } from '@/features/player/hooks/useOverlayVisibility';
import { usePlaybackState } from '@/features/player/hooks/usePlaybackState';
import { usePlayerFavourite } from '@/features/player/hooks/usePlayerFavourite';
import { usePlayerRemote } from '@/features/player/hooks/usePlayerRemote';
import { useQueuePosition } from '@/features/player/hooks/useQueuePosition';
import { useRecordRecent } from '@/features/player/hooks/useRecordRecent';
import { useResolvedStream } from '@/features/player/hooks/useResolvedStream';
import { useRoomDetails } from '@/features/player/hooks/useRoomDetails';
import { derivePlayerStatus } from '@/features/player/model/playerStatus';
import { zapInSession } from '@/features/player/store/playbackSessionThunks';
import { useAppDispatch } from '@/store/hooks';

import { ZAP_SETTLE_MS } from './PlayerScreen.constants';

import type { PlayerScreenProps } from './PlayerScreen.types';
import type { ZapDirection } from '@/features/player/model/playbackQueue.types';

export const PlayerScreen = ({ username }: PlayerScreenProps) => {
  const router = useRouter();
  const room = useRoomDetails(username);
  const queuePosition = useQueuePosition();
  const dispatch = useAppDispatch();

  const [lookupUsername] = useDebounce(username, ZAP_SETTLE_MS);
  const isSettling = lookupUsername !== username;
  const stream = useResolvedStream(lookupUsername);
  const playback = usePlaybackState({
    requestKey: stream.requestKey,
    username: lookupUsername,
    onRecover: stream.retry,
  });

  const resolution = isSettling ? null : stream.resolution;
  const hlsUrl = resolution?.kind === 'playable' ? resolution.hlsUrl : null;
  const status = derivePlayerStatus({
    resolution,
    hasFirstFrame: playback.hasFirstFrame,
    isBuffering: playback.isBuffering,
    playbackFailure: playback.failure,
    roomName: username,
  });
  const isShowingProblem = status?.kind === 'problem';
  const isPlaying = hlsUrl !== null && playback.hasFirstFrame && playback.failure === null;
  const { isFavourite, toggleFavourite } = usePlayerFavourite(username);
  const { isVisible: isOverlayVisible, reveal: revealOverlay } = useOverlayVisibility(
    status?.kind === 'connecting' || isShowingProblem,
  );

  useRecordRecent({
    username,
    hasStartedPlaying: isPlaying,
    playbackKey: stream.requestKey,
  });

  const handleZap = useCallback(
    (direction: ZapDirection) => {
      const nextUsername = dispatch(zapInSession(direction));

      if (nextUsername === null) {
        return;
      }

      router.setParams({ username: nextUsername });
      revealOverlay();
    },
    [dispatch, revealOverlay, router],
  );

  const handleNextRoom = useCallback(() => {
    handleZap('next');
  }, [handleZap]);

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  usePlayerRemote({ onZap: handleZap, onRevealOverlay: revealOverlay });

  const canZap = queuePosition !== null && queuePosition.total > 1;

  // Stacked bottom to top: the video, the room info over it, and the status panel above both.
  return (
    <Screen>
      <PlayerStage
        video={
          hlsUrl
            ? {
                streamKey: stream.requestKey,
                hlsUrl,
                onReadyForDisplay: playback.handleReadyForDisplay,
                onBuffer: playback.handleBuffer,
                onError: playback.handleError,
                onEnd: playback.handleEnd,
              }
            : null
        }
        isBackdropVisible={hlsUrl === null || !playback.hasFirstFrame}
        thumbnailUrl={room?.thumbnailUrl ?? null}
        accessibilityLabel={`Playing ${username}`}
        hasTVPreferredFocus={!isShowingProblem}
        onPress={revealOverlay}
        onLongPress={toggleFavourite}
      />

      <PlayerOverlay
        isVisible={isOverlayVisible}
        username={username}
        room={room}
        queuePosition={queuePosition}
        isPlaying={isPlaying}
        isFavourite={isFavourite}
      />

      {status ? (
        <PlayerStatusView
          status={status}
          onRetry={stream.retry}
          onNextRoom={canZap ? handleNextRoom : undefined}
          onBack={handleBack}
        />
      ) : null}
    </Screen>
  );
};
