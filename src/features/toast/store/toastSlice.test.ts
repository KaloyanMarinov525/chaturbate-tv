import { toastDismissed, toastShown, toastSlice } from './toastSlice';

import type { UnknownAction } from '@reduxjs/toolkit';

const reduce = (actions: readonly UnknownAction[]) => {
  return actions.reduce(toastSlice.reducer, toastSlice.getInitialState()).current;
};

describe('toastSlice', () => {
  it('replaces the current toast with a new id each time', () => {
    expect(reduce([toastShown('saved'), toastShown('saved')])).toEqual({ id: 2, text: 'saved' });
  });

  it('dismisses only the toast it was asked to', () => {
    expect(reduce([toastShown('first'), toastShown('second'), toastDismissed(1)])).toEqual({
      id: 2,
      text: 'second',
    });
    expect(reduce([toastShown('first'), toastDismissed(1)])).toBeNull();
  });
});
