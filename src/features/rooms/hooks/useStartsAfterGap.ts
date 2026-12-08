import { useLayoutEffect, useSyncExternalStore } from 'react';

import type { RenderedRows } from '@/features/rooms/model/renderedRows.types';

/** Marks this row as rendered, and tells whether the row above it is not (yet, or any more). */
export function useStartsAfterGap(renderedRows: RenderedRows, rowIndex: number): boolean {
  useLayoutEffect(() => renderedRows.add(rowIndex), [renderedRows, rowIndex]);

  return useSyncExternalStore(renderedRows.subscribe, () => renderedRows.startsAfterGap(rowIndex));
}
