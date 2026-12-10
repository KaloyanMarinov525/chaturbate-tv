import { resolveFocusAfterShrink } from './listFocus';

describe('resolveFocusAfterShrink', () => {
  it('keeps focus when no card in the list is focused', () => {
    expect(resolveFocusAfterShrink(null, 0)).toEqual({ kind: 'keep' });
    expect(resolveFocusAfterShrink(null, 12)).toEqual({ kind: 'keep' });
  });

  it('keeps focus when the focused slot still exists', () => {
    expect(resolveFocusAfterShrink(0, 1)).toEqual({ kind: 'keep' });
    expect(resolveFocusAfterShrink(4, 10)).toEqual({ kind: 'keep' });
  });

  it('moves focus to the new last card when the focused slot was removed', () => {
    expect(resolveFocusAfterShrink(9, 7)).toEqual({ kind: 'move', index: 6 });
    expect(resolveFocusAfterShrink(1, 1)).toEqual({ kind: 'move', index: 0 });
  });

  it('hands focus to another list when this one emptied', () => {
    expect(resolveFocusAfterShrink(0, 0)).toEqual({ kind: 'noCard' });
  });
});
