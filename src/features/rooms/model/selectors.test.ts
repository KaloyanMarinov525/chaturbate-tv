import { createTestRoom } from './room.fixtures';
import {
  applyRoomFilters,
  buildRoomIndex,
  isRoomOnline,
  isUsernameLikeQuery,
  parseSearchQuery,
  searchRooms,
  selectPopularTags,
  sortRooms,
} from './selectors';

const rooms = [
  createTestRoom({
    username: 'alpha_star',
    gender: 'female',
    viewerCount: 50,
    secondsOnline: 900,
    tags: ['music', 'chill'],
  }),
  createTestRoom({
    username: 'bravo',
    gender: 'male',
    viewerCount: 500,
    secondsOnline: 60,
    tags: ['gaming'],
  }),
  createTestRoom({
    username: 'charlie_duo',
    gender: 'couple',
    viewerCount: 120,
    secondsOnline: 3000,
    tags: ['music', 'talk'],
  }),
  createTestRoom({
    username: 'delta',
    gender: 'trans',
    viewerCount: 5,
    secondsOnline: 30,
    tags: ['musician'],
  }),
];

const usernamesOf = (roomList: readonly { username: string }[]): string[] => {
  return roomList.map((room) => room.username);
};

describe('applyRoomFilters', () => {
  it('returns every room in feed order for the default filters', () => {
    expect(
      usernamesOf(applyRoomFilters(rooms, { gender: 'all', tag: null, sort: 'featured' })),
    ).toEqual(['alpha_star', 'bravo', 'charlie_duo', 'delta']);
  });

  it('filters by gender and tag together', () => {
    expect(
      usernamesOf(applyRoomFilters(rooms, { gender: 'couple', tag: 'music', sort: 'featured' })),
    ).toEqual(['charlie_duo']);
    expect(
      usernamesOf(applyRoomFilters(rooms, { gender: 'male', tag: 'music', sort: 'featured' })),
    ).toEqual([]);
  });

  it('matches tags exactly, not by prefix', () => {
    expect(
      usernamesOf(applyRoomFilters(rooms, { gender: 'all', tag: 'music', sort: 'featured' })),
    ).toEqual(['alpha_star', 'charlie_duo']);
  });
});

describe('sortRooms', () => {
  it('sorts by viewers descending', () => {
    expect(usernamesOf(sortRooms(rooms, 'most-viewers'))).toEqual([
      'bravo',
      'charlie_duo',
      'alpha_star',
      'delta',
    ]);
  });

  it('sorts just-started rooms first', () => {
    expect(usernamesOf(sortRooms(rooms, 'just-started'))).toEqual([
      'delta',
      'bravo',
      'alpha_star',
      'charlie_duo',
    ]);
  });

  it('does not mutate the input array', () => {
    const originalOrder = usernamesOf(rooms);

    sortRooms(rooms, 'most-viewers');

    expect(usernamesOf(rooms)).toEqual(originalOrder);
  });
});

describe('selectPopularTags', () => {
  it('orders tags by room count, breaking ties alphabetically, and respects the limit', () => {
    expect(selectPopularTags(rooms, 3)).toEqual(['music', 'chill', 'gaming']);
  });

  it('returns an empty list for no rooms', () => {
    expect(selectPopularTags([], 5)).toEqual([]);
  });
});

describe('parseSearchQuery', () => {
  it('normalises case and whitespace and detects tag-only queries', () => {
    expect(parseSearchQuery('  Alpha ')).toEqual({ text: 'alpha', isTagOnly: false });
    expect(parseSearchQuery('#Music')).toEqual({ text: 'music', isTagOnly: true });
    expect(parseSearchQuery('#  ')).toEqual({ text: '', isTagOnly: true });
  });
});

describe('searchRooms', () => {
  it('returns nothing for an empty query', () => {
    expect(searchRooms(rooms, '   ')).toEqual([]);
  });

  it('ranks exact username, then prefix, then contains, then tag matches', () => {
    const extendedRooms = [
      ...rooms,
      createTestRoom({ username: 'music', viewerCount: 1 }),
      createTestRoom({ username: 'musicbox', viewerCount: 2 }),
      createTestRoom({ username: 'live_music', viewerCount: 3 }),
    ];

    expect(usernamesOf(searchRooms(extendedRooms, 'music'))).toEqual([
      'music',
      'musicbox',
      'live_music',
      'charlie_duo',
      'alpha_star',
      'delta',
    ]);
  });

  it('matches any part of a username, case-insensitively', () => {
    expect(usernamesOf(searchRooms(rooms, 'STAR'))).toEqual(['alpha_star']);
  });

  it('only matches tags for #queries, exact tag first then prefix', () => {
    expect(usernamesOf(searchRooms(rooms, '#mus'))).toEqual(['charlie_duo', 'alpha_star', 'delta']);
    expect(usernamesOf(searchRooms(rooms, '#music'))).toEqual([
      'charlie_duo',
      'alpha_star',
      'delta',
    ]);
    expect(usernamesOf(searchRooms(rooms, '#bravo'))).toEqual([]);
  });

  it('applies the result limit', () => {
    expect(searchRooms(rooms, '#m', 1)).toHaveLength(1);
  });
});

describe('isUsernameLikeQuery', () => {
  it('accepts plain usernames and rejects tags, spaces and very short input', () => {
    expect(isUsernameLikeQuery('Some_User1')).toBe(true);
    expect(isUsernameLikeQuery('#music')).toBe(false);
    expect(isUsernameLikeQuery('two words')).toBe(false);
    expect(isUsernameLikeQuery('a')).toBe(false);
  });
});

describe('isRoomOnline', () => {
  it('looks usernames up case-insensitively in the snapshot index', () => {
    const roomIndex = buildRoomIndex(rooms);

    expect(isRoomOnline(roomIndex, 'BRAVO')).toBe(true);
    expect(isRoomOnline(roomIndex, 'nobody')).toBe(false);
  });
});
