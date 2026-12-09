import { DEFAULT_ROOM_FILTERS } from '@/features/rooms/model/selectors.constants';

import {
  filtersReset,
  genderChanged,
  roomFiltersSlice,
  sortChanged,
  tagCleared,
  tagToggled,
} from './roomFiltersSlice';

import type { UnknownAction } from '@reduxjs/toolkit';

const reduce = (actions: readonly UnknownAction[]) => {
  return actions.reduce(roomFiltersSlice.reducer, roomFiltersSlice.getInitialState()).filters;
};

describe('roomFiltersSlice', () => {
  it('starts from the default filters', () => {
    expect(reduce([])).toEqual(DEFAULT_ROOM_FILTERS);
  });

  it('changes one filter and keeps the others', () => {
    expect(
      reduce([tagToggled('music'), genderChanged('couple'), sortChanged('most-viewers')]),
    ).toEqual({ gender: 'couple', tag: 'music', sort: 'most-viewers' });
  });

  it('clears the tag when the active tag is selected again, or explicitly', () => {
    expect(reduce([tagToggled('music'), tagToggled('music')]).tag).toBeNull();
    expect(reduce([tagToggled('music'), tagCleared()]).tag).toBeNull();
  });

  it('resets every filter', () => {
    expect(reduce([tagToggled('music'), genderChanged('male'), filtersReset()])).toEqual(
      DEFAULT_ROOM_FILTERS,
    );
  });
});
