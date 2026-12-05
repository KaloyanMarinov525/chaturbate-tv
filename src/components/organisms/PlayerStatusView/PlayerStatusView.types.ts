import type { PlayerStatus } from '../../../features/player/model/playerStatus';

export interface PlayerStatusViewProps {
  status: PlayerStatus;
  onRetry: () => void;
  /** Present only when there is another room to zap to. */
  onNextRoom?: () => void;
  onBack: () => void;
}
