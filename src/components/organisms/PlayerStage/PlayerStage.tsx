import { Pressable, StyleSheet } from 'react-native';

import { RoomBackdrop } from '@/components/atoms/RoomBackdrop';
import { VideoSurface } from '@/components/atoms/VideoSurface';

import { LONG_PRESS_DELAY_MS } from './PlayerStage.constants';

import type { PlayerStageProps } from './PlayerStage.types';

/**
 * Full-screen video with the blurred room thumbnail behind it until the first frame. It is the
 * only focusable element during playback: OK reveals the overlay, and Left/Right have nowhere to
 * move focus, so they reach the zapping handler cleanly.
 */
export const PlayerStage = ({
  video,
  isBackdropVisible,
  thumbnailUrl,
  accessibilityLabel,
  hasTVPreferredFocus,
  onPress,
  onLongPress,
}: PlayerStageProps) => {
  return (
    <Pressable
      style={StyleSheet.absoluteFill}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={LONG_PRESS_DELAY_MS}
      hasTVPreferredFocus={hasTVPreferredFocus}
      accessibilityLabel={accessibilityLabel}
    >
      {video ? (
        <VideoSurface
          key={video.streamKey}
          hlsUrl={video.hlsUrl}
          onReadyForDisplay={video.onReadyForDisplay}
          onBuffer={video.onBuffer}
          onError={video.onError}
          onEnd={video.onEnd}
        />
      ) : null}

      {isBackdropVisible ? <RoomBackdrop thumbnailUrl={thumbnailUrl} /> : null}
    </Pressable>
  );
};
