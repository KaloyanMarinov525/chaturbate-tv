import { resolveFocusAfterResize } from '../listFocus';

describe('resolveFocusAfterResize', () => {
  it('keeps focus when no card in the list is focused', () => {
    expect(resolveFocusAfterResize(null, 0)).toEqual({ kind: 'keep' });
    expect(resolveFocusAfterResize(null, 12)).toEqual({ kind: 'keep' });
  });

  it('keeps focus when the focused slot still exists', () => {
    expect(resolveFocusAfterResize(0, 1)).toEqual({ kind: 'keep' });
    expect(resolveFocusAfterResize(4, 10)).toEqual({ kind: 'keep' });
  });

  it('moves focus to the new last card when the focused slot was removed', () => {
    expect(resolveFocusAfterResize(9, 7)).toEqual({ kind: 'move', index: 6 });
    expect(resolveFocusAfterResize(1, 1)).toEqual({ kind: 'move', index: 0 });
  });

  it('hands focus to another list when this one emptied', () => {
    expect(resolveFocusAfterResize(0, 0)).toEqual({ kind: 'elsewhere' });
  });
});
