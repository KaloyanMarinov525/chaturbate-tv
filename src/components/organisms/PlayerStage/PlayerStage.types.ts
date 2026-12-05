import type { VideoSurfaceProps } from '@/components/atoms/VideoSurface';

export interface PlayerStageVideo extends VideoSurfaceProps {
  /** Changes with every lookup attempt, so a retry remounts the player. */
  streamKey: string;
}

export interface PlayerStageProps {
  /** Null until a playable stream has been resolved. */
  video: PlayerStageVideo | null;
  /** The blurred thumbnail stays up until the first frame, so zapping never flashes black. */
  isBackdropVisible: boolean;
  thumbnailUrl: string | null;
  accessibilityLabel: string;
  hasTVPreferredFocus: boolean;
  onPress: () => void;
  onLongPress: () => void;
}
