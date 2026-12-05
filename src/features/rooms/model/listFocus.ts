/**
 * What to do with TV focus after a list changes size while one of its cards has focus.
 * Cards are keyed by position, so the focused native view survives unless its slot is removed.
 */
export type ListResizeFocus =
  { kind: 'keep' } | { kind: 'move'; index: number } | { kind: 'elsewhere' };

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
