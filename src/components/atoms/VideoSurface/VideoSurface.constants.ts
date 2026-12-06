import type { BufferConfig, ControlsStyles } from 'react-native-video';

/**
 * react-native-video's Android view draws its own red "LIVE" label top-left on every live stream,
 * even with `controls={false}`. Every room here is live, and a label that never moves is an OLED
 * burn-in risk, so it is turned off. Android only; the iOS player draws no such label.
 */
export const NATIVE_CONTROLS_STYLES: ControlsStyles = {
  hideLiveBadge: true,
};

/**
 * Tuned for live LL-HLS on TV Wi-Fi: start quickly, sit ~5 s behind the live edge, and let the
 * player nudge its speed slightly to hold that distance instead of rebuffering.
 */
export const LIVE_BUFFER_CONFIG: BufferConfig = {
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
