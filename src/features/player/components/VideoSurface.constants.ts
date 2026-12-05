import type { BufferConfig } from 'react-native-video';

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
