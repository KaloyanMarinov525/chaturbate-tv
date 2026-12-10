import type { ShrinkFocusDecision } from './listFocus.types';

export const resolveFocusAfterShrink = (
  focusedIndex: number | null,
  itemCount: number,
): ShrinkFocusDecision => {
  if (focusedIndex === null || focusedIndex < itemCount) {
    return { kind: 'keep' };
  }

  if (itemCount === 0) {
    return { kind: 'noCard' };
  }

  return { kind: 'move', index: itemCount - 1 };
};
