import { getAdjacentIndex, resolveRestoreIndex } from '../playbackQueue';

describe('getAdjacentIndex', () => {
  it('moves forward and backward', () => {
    expect(getAdjacentIndex(1, 'next', 5)).toBe(2);
    expect(getAdjacentIndex(1, 'previous', 5)).toBe(0);
  });

  it('wraps around both ends', () => {
    expect(getAdjacentIndex(4, 'next', 5)).toBe(0);
    expect(getAdjacentIndex(0, 'previous', 5)).toBe(4);
  });

  it('stays put in a single-item queue and returns -1 for an empty one', () => {
    expect(getAdjacentIndex(0, 'next', 1)).toBe(0);
    expect(getAdjacentIndex(0, 'next', 0)).toBe(-1);
  });
});

describe('resolveRestoreIndex', () => {
  const usernames = ['anna', 'bea', 'cleo', 'dana'];

  it('finds the room when it is still listed, even if it moved', () => {
    expect(resolveRestoreIndex(usernames, { username: 'cleo', index: 0 })).toBe(2);
  });

  it('falls back to the clamped previous index when the room is gone', () => {
    expect(resolveRestoreIndex(usernames, { username: 'gone', index: 1 })).toBe(1);
    expect(resolveRestoreIndex(usernames, { username: 'gone', index: 10 })).toBe(3);
    expect(resolveRestoreIndex(usernames, { username: 'gone', index: -3 })).toBe(0);
  });

  it('returns -1 for an empty list', () => {
    expect(resolveRestoreIndex([], { username: 'anna', index: 0 })).toBe(-1);
  });
});
