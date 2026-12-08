import { createTestSavedRoom } from '@/features/rooms/model/savedRoom.fixtures';

import { toggleFavourite } from './favourites';

describe('toggleFavourite', () => {
  it('adds new rooms to the front and removes existing ones', () => {
    const added = toggleFavourite([createTestSavedRoom('alpha')], createTestSavedRoom('beta'));
    const removed = toggleFavourite(added, createTestSavedRoom('alpha'));

    expect(added.map(({ username }) => username)).toEqual(['beta', 'alpha']);
    expect(removed.map(({ username }) => username)).toEqual(['beta']);
  });

  it('respects the limit', () => {
    const favourites = [createTestSavedRoom('alpha'), createTestSavedRoom('beta')];
    const added = toggleFavourite(favourites, createTestSavedRoom('gamma'), 2);

    expect(added.map(({ username }) => username)).toEqual(['gamma', 'alpha']);
  });
});
