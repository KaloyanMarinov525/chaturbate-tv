import type { ZapDirection } from '@/features/player/model/playbackQueue.types';

export interface UsePlayerRemoteOptions {
  onZap: (direction: ZapDirection) => void;
  onRevealOverlay: () => void;
}
