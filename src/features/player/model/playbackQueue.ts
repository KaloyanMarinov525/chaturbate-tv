import type { FocusRestoreTarget, ZapDirection } from './playbackQueue.types';

/** Next/previous index with wrap-around, so zapping never dead-ends. */
export const getAdjacentIndex = (
  currentIndex: number,
  direction: ZapDirection,
  queueLength: number,
): number => {
  if (queueLength <= 0) {
    return -1;
  }

  const step = direction === 'next' ? 1 : -1;

  return (((currentIndex + step) % queueLength) + queueLength) % queueLength;
};

/**
 * Where focus should land when returning to a list: the same room if it is still listed,
 * otherwise the nearest surviving position (clamped), or -1 for an empty list.
 */
export const resolveRestoreIndex = (
  usernames: readonly string[],
  target: Pick<FocusRestoreTarget, 'username' | 'index'>,
): number => {
  if (usernames.length === 0) {
    return -1;
  }

  const currentIndex = usernames.indexOf(target.username);

  if (currentIndex !== -1) {
    return currentIndex;
  }

  return Math.min(Math.max(target.index, 0), usernames.length - 1);
};
