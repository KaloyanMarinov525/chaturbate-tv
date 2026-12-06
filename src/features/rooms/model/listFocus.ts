import type { ListResizeFocus } from './listFocus.types';

export function resolveFocusAfterResize(
  focusedIndex: number | null,
  itemCount: number,
): ListResizeFocus {
  if (focusedIndex === null || focusedIndex < itemCount) {
    return { kind: 'keep' };
  }

  if (itemCount === 0) {
    return { kind: 'elsewhere' };
  }

  return { kind: 'move', index: itemCount - 1 };
}
