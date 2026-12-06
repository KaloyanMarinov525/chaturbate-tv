import { createTestRoom } from '@/features/rooms/model/room.fixtures';

import { rankFilterTags } from './filterTags';

const ROOMS = [
  createTestRoom({ username: 'alice', gender: 'female', tags: ['music', 'art'] }),
  createTestRoom({ username: 'bella', gender: 'female', tags: ['music'] }),
  createTestRoom({ username: 'carl', gender: 'male', tags: ['gaming'] }),
];

describe('rankFilterTags', () => {
  it('ranks tags among the rooms of the chosen gender', () => {
    expect(rankFilterTags(ROOMS, { gender: 'female', tag: null }, 5)).toEqual(['music', 'art']);
    expect(rankFilterTags(ROOMS, { gender: 'male', tag: null }, 5)).toEqual(['gaming']);
  });

  it('keeps the active tag first when it is not among the top tags', () => {
    expect(rankFilterTags(ROOMS, { gender: 'female', tag: 'gaming' }, 2)).toEqual([
      'gaming',
      'music',
    ]);
  });
});
