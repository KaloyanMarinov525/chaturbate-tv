import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Video from 'react-native-video';

import { colors } from '../../../ui/theme';

import type { VideoErrorLike } from '../model/playbackErrors';
import type { BufferConfig, ReactVideoSource } from 'react-native-video';

/**
 * Tuned for live LL-HLS on TV Wi-Fi: start quickly, sit ~5 s behind the live edge, and let the
 * player nudge its speed slightly to hold that distance instead of rebuffering.
 */
const LIVE_BUFFER_CONFIG: BufferConfig = {
  minBufferMs: 4_000,
  maxBufferMs: 20_000,
  bufferForPlaybackMs: 1_500,
  bufferForPlaybackAfterRebufferMs: 3_000,
  backBufferDurationMs: 0,
  live: {
    targetOffsetMs: 5_000,
    minOffsetMs: 2_500,
    maxOffsetMs: 12_000,
    minPlaybackSpeed: 0.97,
    maxPlaybackSpeed: 1.04,
  },
};

export interface VideoSurfaceProps {
  hlsUrl: string;
  onReadyForDisplay: () => void;
  onBuffer: (event: { isBuffering: boolean }) => void;
  onError: (event: VideoErrorLike) => void;
  onEnd: () => void;
}

/**
 * Fullscreen HLS video. The source object is memoised on the URL: the site's master playlist URL
 * only works once, so an accidental reload would fail with 403.
 */
export function VideoSurface({
  hlsUrl,
  onReadyForDisplay,
  onBuffer,
  onError,
  onEnd,
}: VideoSurfaceProps) {
  const source = useMemo<ReactVideoSource>(
    () => ({ uri: hlsUrl, type: 'm3u8', bufferConfig: LIVE_BUFFER_CONFIG }),
    [hlsUrl],
  );

  return (
    <Video
      source={source}
      style={StyleSheet.absoluteFill}
      resizeMode="contain"
      controls={false}
      paused={false}
      // The surface underneath owns TV focus; the native player view must not take it.
      focusable={false}
      shutterColor={colors.background}
      preventsDisplaySleepDuringVideoPlayback
      onReadyForDisplay={onReadyForDisplay}
      onBuffer={onBuffer}
      onError={onError}
      onEnd={onEnd}
    />
  );
}
