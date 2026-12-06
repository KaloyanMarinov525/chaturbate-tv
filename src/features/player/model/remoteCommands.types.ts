import type { ZapDirection } from './playbackQueue.types';

export interface ZapCommand {
  kind: 'zap';
  direction: ZapDirection;
}

export interface RevealOverlayCommand {
  kind: 'reveal-overlay';
}

export type PlayerCommand = ZapCommand | RevealOverlayCommand;

export interface RemoteEventLike {
  eventType: string;
  /** 0 = key down, 1 = key up (Android and tvOS); -1 or missing when not a key transition. */
  eventKeyAction?: string | number;
}
