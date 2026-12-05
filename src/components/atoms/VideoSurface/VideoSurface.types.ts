import type { VideoErrorLike } from '../../../features/player/model/playbackErrors';

export interface VideoSurfaceProps {
  hlsUrl: string;
  onReadyForDisplay: () => void;
  onBuffer: (event: { isBuffering: boolean }) => void;
  onError: (event: VideoErrorLike) => void;
  onEnd: () => void;
}
