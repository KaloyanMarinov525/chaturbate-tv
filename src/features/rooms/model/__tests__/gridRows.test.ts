import { chunkIntoRows, getRowIndexForItem } from '../gridRows';

describe('chunkIntoRows', () => {
  it('splits items into full rows plus a partial last row', () => {
    const rows = chunkIntoRows(['a', 'b', 'c', 'd', 'e'], 2);

    expect(rows).toEqual([
      { rowIndex: 0, firstItemIndex: 0, items: ['a', 'b'] },
      { rowIndex: 1, firstItemIndex: 2, items: ['c', 'd'] },
      { rowIndex: 2, firstItemIndex: 4, items: ['e'] },
    ]);
  });

  it('returns no rows for an empty list', () => {
    expect(chunkIntoRows([], 4)).toEqual([]);
  });

  it('rejects a column count below one', () => {
    expect(() => chunkIntoRows(['a'], 0)).toThrow('columnCount');
  });
});

describe('getRowIndexForItem', () => {
  it('maps item positions to row positions', () => {
    expect(getRowIndexForItem(0, 5)).toBe(0);
    expect(getRowIndexForItem(4, 5)).toBe(0);
    expect(getRowIndexForItem(5, 5)).toBe(1);
    expect(getRowIndexForItem(-3, 5)).toBe(0);
  });
});
