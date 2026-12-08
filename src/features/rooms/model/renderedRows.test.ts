import { createRenderedRows } from './renderedRows';

describe('createRenderedRows', () => {
  it('finds the first row after a gap', () => {
    const renderedRows = createRenderedRows();

    for (const rowIndex of [0, 1, 10, 11]) {
      renderedRows.add(rowIndex);
    }

    expect(renderedRows.startsAfterGap(10)).toBe(true);
    expect(renderedRows.startsAfterGap(1)).toBe(false);
    expect(renderedRows.startsAfterGap(11)).toBe(false);
  });

  it('never counts the first row of the grid or a row that is not rendered', () => {
    const renderedRows = createRenderedRows();

    renderedRows.add(0);

    expect(renderedRows.startsAfterGap(0)).toBe(false);
    expect(renderedRows.startsAfterGap(5)).toBe(false);
  });

  it('follows rows as they are rendered and dropped', () => {
    const renderedRows = createRenderedRows();
    const removeRowAbove = renderedRows.add(4);

    renderedRows.add(5);
    expect(renderedRows.startsAfterGap(5)).toBe(false);

    removeRowAbove();
    expect(renderedRows.startsAfterGap(5)).toBe(true);

    renderedRows.add(4);
    expect(renderedRows.startsAfterGap(5)).toBe(false);
  });

  it('tells subscribers about every change until they unsubscribe', () => {
    const renderedRows = createRenderedRows();
    const listener = jest.fn();
    const unsubscribe = renderedRows.subscribe(listener);
    const removeRow = renderedRows.add(3);

    removeRow();
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    renderedRows.add(3);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
