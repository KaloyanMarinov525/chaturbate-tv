import type { Room, RoomsSnapshot } from './room.types';

/** Builds a valid Room for unit tests; override only what the test cares about. */
export const createTestRoom = (overrides: Partial<Room> & Pick<Room, 'username'>): Room => {
  return {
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
};

/** Builds a snapshot of `roomCount` rooms (room0, room1, …); override any other field. */
export const createTestSnapshot = (
  roomCount: number,
  overrides: Partial<Omit<RoomsSnapshot, 'rooms'>> = {},
): RoomsSnapshot => {
  const rooms = Array.from({ length: roomCount }, (_, index) =>
    createTestRoom({ username: `room${index}` }),
  );

  return {
    rooms,
    totalCount: roomCount,
    droppedCount: 0,
    fetchedAt: 0,
    isTruncated: false,
    ...overrides,
  };
};
