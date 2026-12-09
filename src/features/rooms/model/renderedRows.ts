import type { RenderedRows } from './renderedRows.types';

export const createRenderedRows = (): RenderedRows => {
  const rowIndexes = new Set<number>();
  const listeners = new Set<() => void>();

  const notifyListeners = () => {
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    add: (rowIndex) => {
      rowIndexes.add(rowIndex);
      notifyListeners();

      return () => {
        rowIndexes.delete(rowIndex);
        notifyListeners();
      };
    },
    startsAfterGap: (rowIndex) =>
      rowIndex > 0 && rowIndexes.has(rowIndex) && !rowIndexes.has(rowIndex - 1),
    subscribe: (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  };
};
