import type { Room } from '../model/room';

/** Builds a valid Room for unit tests; override only what the test cares about. */
export function createTestRoom(overrides: Partial<Room> & Pick<Room, 'username'>): Room {
  return {
    displayName: overrides.username,
    thumbnailUrl: `https://thumbs.example.test/${overrides.username}.jpg`,
    subject: '',
    viewerCount: 0,
    followerCount: 0,
    tags: [],
    gender: 'female',
    isHd: false,
    isNew: false,
    secondsOnline: 0,
    currentShow: 'public',
    ...overrides,
  };
}
