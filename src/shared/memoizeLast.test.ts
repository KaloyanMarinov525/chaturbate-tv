import { memoizeLast } from './memoizeLast';

describe('memoizeLast', () => {
  it('reuses the result while the arguments stay the same', () => {
    const compute = jest.fn((values: readonly number[], factor: number) =>
      values.map((value) => value * factor),
    );
    const memoized = memoizeLast(compute);
    const values = [1, 2];

    const firstResult = memoized(values, 2);

    expect(memoized(values, 2)).toBe(firstResult);
    expect(compute).toHaveBeenCalledTimes(1);
  });

  it('recomputes when any argument changes', () => {
    const compute = jest.fn((values: readonly number[], factor: number) =>
      values.map((value) => value * factor),
    );
    const memoized = memoizeLast(compute);
    const values = [1, 2];

    memoized(values, 2);

    expect(memoized(values, 3)).toEqual([3, 6]);
    expect(memoized([1, 2], 3)).toEqual([3, 6]);
    expect(compute).toHaveBeenCalledTimes(3);
  });
});
