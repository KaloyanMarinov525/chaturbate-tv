import type { StreamResolution } from '@/services/streamResolver.types';

export interface ResolvedStream {
  /** Changes on every new lookup (room change or retry); use it to key the video player. */
  requestKey: string;
  /** Null while the lookup for `requestKey` is still running. */
  resolution: StreamResolution | null;
  /** Looks the stream up again. Stream URLs are single-use, so this is also how playback restarts. */
  retry: () => void;
}

export interface SettledLookup {
  requestKey: string;
  resolution: StreamResolution;
}
