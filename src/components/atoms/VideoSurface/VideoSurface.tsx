import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import Video from 'react-native-video';

import { colors } from '@/theme/theme';

import { LIVE_BUFFER_CONFIG, NATIVE_CONTROLS_STYLES } from './VideoSurface.constants';

import type { VideoSurfaceProps } from './VideoSurface.types';
import type { ReactVideoSource } from 'react-native-video';

/**
 * Fullscreen HLS video. The source object is memoised on the URL: the site's master playlist URL
 * only works once, so an accidental reload would fail with 403.
 */
export const VideoSurface = ({
  hlsUrl,
  onReadyForDisplay,
  onBuffer,
  onError,
  onEnd,
}: VideoSurfaceProps) => {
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
      controlsStyles={NATIVE_CONTROLS_STYLES}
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
};
