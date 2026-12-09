import type { GridRow } from './gridRows.types';

/** Splits a flat list into fixed-width rows for a D-pad grid. */
export const chunkIntoRows = <Item>(
  items: readonly Item[],
  columnCount: number,
): GridRow<Item>[] => {
  if (columnCount < 1) {
    throw new Error(`chunkIntoRows: columnCount must be >= 1, got ${columnCount}`);
  }

  const rows: GridRow<Item>[] = [];

  for (let firstItemIndex = 0; firstItemIndex < items.length; firstItemIndex += columnCount) {
    rows.push({
      rowIndex: rows.length,
      firstItemIndex,
      items: items.slice(firstItemIndex, firstItemIndex + columnCount),
    });
  }

  return rows;
};

export const getRowIndexForItem = (itemIndex: number, columnCount: number): number => {
  return Math.floor(Math.max(0, itemIndex) / columnCount);
};
