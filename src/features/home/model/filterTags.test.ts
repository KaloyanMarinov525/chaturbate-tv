import { createTestRoom } from '@/features/rooms/model/room.fixtures';

import { selectFilterTags } from './filterTags';

const ROOMS = [
  createTestRoom({ username: 'alice', gender: 'female', tags: ['music', 'art'] }),
  createTestRoom({ username: 'bella', gender: 'female', tags: ['music'] }),
  createTestRoom({ username: 'carl', gender: 'male', tags: ['gaming'] }),
];

describe('selectFilterTags', () => {
  it('ranks tags among the rooms of the chosen gender', () => {
    expect(selectFilterTags(ROOMS, { gender: 'female', tag: null }, 5)).toEqual(['music', 'art']);
    expect(selectFilterTags(ROOMS, { gender: 'male', tag: null }, 5)).toEqual(['gaming']);
  });

  it('keeps the active tag first when it is not among the top tags', () => {
    expect(selectFilterTags(ROOMS, { gender: 'female', tag: 'gaming' }, 2)).toEqual([
      'gaming',
      'music',
    ]);
  });
});
