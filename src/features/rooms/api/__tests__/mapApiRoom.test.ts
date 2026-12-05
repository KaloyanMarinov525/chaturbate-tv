import { appendCacheBuster, mapApiRoom, mapGender, mapShow, normalizeTags } from '../mapApiRoom';
import { apiRoomSchema } from '../onlineRoomsSchema';

import { completeApiRoom, minimalApiRoom } from './fixtures/apiRooms';

const FETCHED_AT = 1_700_000_000_000;

function parseApiRoom(rawRoom: unknown) {
  return apiRoomSchema.parse(rawRoom);
}

describe('mapApiRoom', () => {
  it('maps every field of a complete feed item to the app model', () => {
    const room = mapApiRoom(parseApiRoom(completeApiRoom), { fetchedAt: FETCHED_AT });

    expect(room).toEqual({
      username: 'sample_room',
      displayName: 'Sample Room',
      thumbnailUrl: `https://thumbs.example.test/ri/sample_room.jpg?refresh=${FETCHED_AT}`,
      subject: 'Hello & welcome! Goal : 100 tokens #music #Chill',
      viewerCount: 1234,
      followerCount: 56789,
      tags: ['music', 'chill'],
      gender: 'female',
      isHd: true,
      isNew: false,
      secondsOnline: 3600,
      currentShow: 'public',
    });
  });

  it('fills safe defaults when optional fields are missing', () => {
    const room = mapApiRoom(parseApiRoom(minimalApiRoom), { fetchedAt: FETCHED_AT });

    expect(room).toEqual({
      username: 'minimal_room',
      displayName: 'minimal_room',
      thumbnailUrl: '',
      subject: '',
      viewerCount: 7,
      followerCount: 0,
      tags: [],
      gender: null,
      isHd: false,
      isNew: false,
      secondsOnline: 0,
      currentShow: 'unknown',
    });
  });

  it('falls back to image_url when the 360x270 thumbnail is absent', () => {
    const room = mapApiRoom(
      parseApiRoom({ ...minimalApiRoom, image_url: 'https://thumbs.example.test/full.jpg?size=1' }),
      { fetchedAt: 42 },
    );

    expect(room.thumbnailUrl).toBe('https://thumbs.example.test/full.jpg?size=1&refresh=42');
  });

  it('ignores malformed optional fields instead of rejecting the room', () => {
    const result = apiRoomSchema.safeParse({
      ...minimalApiRoom,
      is_hd: 'yes',
      tags: 'music',
      seconds_online: 'a while',
    });

    expect(result.success).toBe(true);

    if (result.success) {
      const room = mapApiRoom(result.data, { fetchedAt: FETCHED_AT });

      expect(room.isHd).toBe(false);
      expect(room.tags).toEqual([]);
      expect(room.secondsOnline).toBe(0);
    }
  });

  it('rejects items without a username or viewer count', () => {
    expect(apiRoomSchema.safeParse({ num_users: 3 }).success).toBe(false);
    expect(apiRoomSchema.safeParse({ username: '   ', num_users: 3 }).success).toBe(false);
    expect(apiRoomSchema.safeParse({ username: 'someone' }).success).toBe(false);
    expect(apiRoomSchema.safeParse({ username: 'someone', num_users: -1 }).success).toBe(false);
  });
});

describe('mapGender', () => {
  it.each([
    ['f', 'female'],
    ['m', 'male'],
    ['c', 'couple'],
    ['t', 'trans'],
    ['s', 'trans'],
    [' F ', 'female'],
  ])('maps feed code %p to %p', (apiCode, expectedGender) => {
    expect(mapGender(apiCode)).toBe(expectedGender);
  });

  it('returns null for unknown or missing codes', () => {
    expect(mapGender('x')).toBeNull();
    expect(mapGender(undefined)).toBeNull();
  });
});

describe('mapShow', () => {
  it('maps known show states and falls back to unknown', () => {
    expect(mapShow('public')).toBe('public');
    expect(mapShow('Private')).toBe('private');
    expect(mapShow('group')).toBe('group');
    expect(mapShow('away')).toBe('away');
    expect(mapShow('hidden')).toBe('unknown');
    expect(mapShow(undefined)).toBe('unknown');
  });
});

describe('normalizeTags', () => {
  it('lower-cases, strips leading #, drops empties and de-duplicates', () => {
    expect(normalizeTags(['Music', '#music', ' ', '#Art', 'art '])).toEqual(['music', 'art']);
  });
});

describe('appendCacheBuster', () => {
  it('uses ? or & depending on the existing query string', () => {
    expect(appendCacheBuster('https://host.test/a.jpg', 5)).toBe(
      'https://host.test/a.jpg?refresh=5',
    );
    expect(appendCacheBuster('https://host.test/a.jpg?x=1', 5)).toBe(
      'https://host.test/a.jpg?x=1&refresh=5',
    );
  });

  it('leaves an empty URL empty', () => {
    expect(appendCacheBuster('', 5)).toBe('');
  });
});
