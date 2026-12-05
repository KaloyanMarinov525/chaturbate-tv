import type { ZapDirection } from './playbackQueue';

export type PlayerCommand = { kind: 'zap'; direction: ZapDirection } | { kind: 'reveal-overlay' };

export interface RemoteEventLike {
  eventType: string;
  /** 0 = key down, 1 = key up (Android and tvOS); -1 or missing when not a key transition. */
  eventKeyAction?: string | number;
}

const KEY_DOWN_ACTION = 0;
const KEY_UP_ACTION = 1;

/**
 * Player key map. OK is not here: it reaches the focused surface as a press (reveal) or a long
 * press (favourite), like everywhere else in the app. Held keys arrive as `long*` repeats.
 */
export function toPlayerCommand(eventType: string): PlayerCommand | null {
  switch (eventType) {
    case 'left':
    case 'longLeft':
    case 'previous':
    case 'rewind':
    case 'longRewind':
    case 'channelDown':
      return { kind: 'zap', direction: 'previous' };
    case 'right':
    case 'longRight':
    case 'next':
    case 'fastForward':
    case 'longFastForward':
    case 'channelUp':
      return { kind: 'zap', direction: 'next' };
    case 'up':
    case 'longUp':
    case 'down':
    case 'longDown':
    case 'info':
    case 'menu':
    case 'playPause':
      return { kind: 'reveal-overlay' };
    default:
      return null;
  }
}

/**
 * Lets each physical press through exactly once. Android TV sends only key-up events unless
 * key-down dispatch is enabled natively, while tvOS sends both: act on key-down when one arrives
 * and swallow its key-up; otherwise act on the key-up.
 */
export function createKeyPressFilter(): (event: RemoteEventLike) => boolean {
  const keysHandledOnDown = new Set<string>();

  return ({ eventType, eventKeyAction }) => {
    const keyAction = Number(eventKeyAction);

    if (keyAction === KEY_DOWN_ACTION) {
      keysHandledOnDown.add(eventType);

      return true;
    }

    if (keyAction === KEY_UP_ACTION) {
      return !keysHandledOnDown.delete(eventType);
    }

    return true;
  };
}
