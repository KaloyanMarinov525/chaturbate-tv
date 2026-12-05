import { useCallback } from 'react';

import { PlayerOverlay } from '../../components/organisms/PlayerOverlay';
import { PlayerStage } from '../../components/organisms/PlayerStage';
import { PlayerStatusView } from '../../components/organisms/PlayerStatusView';
import { PlayerTemplate } from '../../components/templates/PlayerTemplate';
import { useOverlayVisibility } from '../../features/player/hooks/useOverlayVisibility';
import { usePlaybackState } from '../../features/player/hooks/usePlaybackState';
import { usePlayerLibrary } from '../../features/player/hooks/usePlayerLibrary';
import { usePlayerRemote } from '../../features/player/hooks/usePlayerRemote';
import { useQueuePosition } from '../../features/player/hooks/useQueuePosition';
import { useResolvedStream } from '../../features/player/hooks/useResolvedStream';
import { useRoomDetails } from '../../features/player/hooks/useRoomDetails';
import { derivePlayerStatus } from '../../features/player/model/playerStatus';
import { usePlaybackSessionStore } from '../../features/player/store/playbackSessionStore';
import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';

import { ZAP_SETTLE_MS } from './PlayerScreen.constants';

import type { ZapDirection } from '../../features/player/model/playbackQueue';
import type { RootScreenProps } from '../../root/navigation/routes';

export const PlayerScreen = ({ navigation, route }: RootScreenProps<'Player'>) => {
  const { username } = route.params;
  const room = useRoomDetails(username);
  const queuePosition = useQueuePosition();
  const zapInSession = usePlaybackSessionStore((state) => state.zap);

  const lookupUsername = useDebouncedValue(username, ZAP_SETTLE_MS);
  const isSettling = lookupUsername !== username;
  const stream = useResolvedStream(lookupUsername);
  const playback = usePlaybackState({
    requestKey: stream.requestKey,
    username: lookupUsername,
    onRecover: stream.retry,
  });

  const resolution = isSettling ? null : stream.resolution;
  const hlsUrl = resolution?.kind === 'playable' ? resolution.hlsUrl : null;
  const roomName = room?.displayName ?? username;
  const status = derivePlayerStatus({
    resolution,
    hasFirstFrame: playback.hasFirstFrame,
    isBuffering: playback.isBuffering,
    playbackFailure: playback.failure,
    roomName,
  });
  const isShowingProblem = status?.kind === 'problem';
  const isPlaying = hlsUrl !== null && playback.hasFirstFrame && playback.failure === null;
  const library = usePlayerLibrary({
    username,
    room,
    hasStartedPlaying: isPlaying,
    playbackKey: stream.requestKey,
  });
  const { isVisible: isOverlayVisible, reveal: revealOverlay } = useOverlayVisibility(
    status?.kind === 'connecting' || isShowingProblem,
  );

  const handleZap = useCallback(
    (direction: ZapDirection) => {
      const nextUsername = zapInSession(direction);

      if (nextUsername === null) {
        return;
      }

      navigation.setParams({ username: nextUsername });
      revealOverlay();
    },
    [navigation, revealOverlay, zapInSession],
  );

  const handleNextRoom = useCallback(() => {
    handleZap('next');
  }, [handleZap]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  usePlayerRemote({ onZap: handleZap, onRevealOverlay: revealOverlay });

  const canZap = queuePosition !== null && queuePosition.total > 1;

  return (
    <PlayerTemplate
      stage={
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
          accessibilityLabel={`Playing ${roomName}`}
          hasTVPreferredFocus={!isShowingProblem}
          onPress={revealOverlay}
          onLongPress={library.toggleFavourite}
        />
      }
      overlay={
        <PlayerOverlay
          isVisible={isOverlayVisible}
          username={username}
          room={room}
          queuePosition={queuePosition}
          isPlaying={isPlaying}
          isFavourite={library.isFavourite}
        />
      }
      status={
        status ? (
          <PlayerStatusView
            status={status}
            onRetry={stream.retry}
            onNextRoom={canZap ? handleNextRoom : undefined}
            onBack={handleBack}
          />
        ) : null
      }
    />
  );
};
