import { useCallback } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useDebouncedValue } from '../../shared/hooks/useDebouncedValue';
import { colors } from '../../ui/theme';

import { PlayerOverlay } from './components/PlayerOverlay';
import { PlayerStatusView } from './components/PlayerStatusView';
import { RoomBackdrop } from './components/RoomBackdrop';
import { VideoSurface } from './components/VideoSurface';
import { useOverlayVisibility } from './hooks/useOverlayVisibility';
import { usePlaybackState } from './hooks/usePlaybackState';
import { usePlayerLibrary } from './hooks/usePlayerLibrary';
import { usePlayerRemote } from './hooks/usePlayerRemote';
import { useResolvedStream } from './hooks/useResolvedStream';
import { useRoomDetails } from './hooks/useRoomDetails';
import { useTvMenuKey } from './hooks/useTvMenuKey';
import { derivePlayerStatus } from './model/playerStatus';
import { usePlaybackSessionStore } from './store/playbackSessionStore';

import type { QueuePosition } from './components/PlayerOverlay';
import type { ZapDirection } from './model/playbackQueue';
import type { RootScreenProps } from '../../root/navigation/routes';

/** Rapid Left/Right only updates the overlay; the stream is looked up once the user settles. */
const ZAP_SETTLE_MS = 350;
/** Same hold time as room cards, so "hold OK = favourite" feels identical everywhere. */
const LONG_PRESS_DELAY_MS = 650;

function useQueuePosition(): QueuePosition | null {
  const currentIndex = usePlaybackSessionStore((state) => state.currentIndex);
  const queueLength = usePlaybackSessionStore((state) => state.queue.length);

  return currentIndex >= 0 && queueLength > 0 ? { index: currentIndex, total: queueLength } : null;
}

export function PlayerScreen({ navigation, route }: RootScreenProps<'Player'>) {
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
  const status = derivePlayerStatus({
    resolution,
    hasFirstFrame: playback.hasFirstFrame,
    isBuffering: playback.isBuffering,
    playbackFailure: playback.failure,
    roomName: room?.displayName ?? username,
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
  useTvMenuKey();

  const canZap = queuePosition !== null && queuePosition.total > 1;

  return (
    <View style={styles.screen}>
      {/* The only focusable element during playback: OK reveals the overlay, and Left/Right
          have nowhere to move focus, so they reach the zapping handler cleanly. */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={revealOverlay}
        onLongPress={library.toggleFavourite}
        delayLongPress={LONG_PRESS_DELAY_MS}
        hasTVPreferredFocus={!isShowingProblem}
        accessibilityLabel={`Playing ${room?.displayName ?? username}`}
      >
        {hlsUrl ? (
          <VideoSurface
            key={stream.requestKey}
            hlsUrl={hlsUrl}
            onReadyForDisplay={playback.handleReadyForDisplay}
            onBuffer={playback.handleBuffer}
            onError={playback.handleError}
            onEnd={playback.handleEnd}
          />
        ) : null}

        {hlsUrl === null || !playback.hasFirstFrame ? (
          <RoomBackdrop thumbnailUrl={room?.thumbnailUrl ?? null} />
        ) : null}
      </Pressable>

      <PlayerOverlay
        isVisible={isOverlayVisible}
        username={username}
        room={room}
        queuePosition={queuePosition}
        isPlaying={isPlaying}
        isFavourite={library.isFavourite}
      />

      {status ? (
        <PlayerStatusView
          status={status}
          onRetry={stream.retry}
          onNextRoom={canZap ? handleNextRoom : undefined}
          onBack={handleBack}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
