// Synthetic demo data for `EXPO_PUBLIC_DATA_SOURCE=fixtures`: lets the whole UI (focus, filters,
// player states) be exercised without touching the real feed. Content is deliberately neutral.
import {
  FIXTURE_GENDERS,
  FIXTURE_SPECIAL_USERNAMES,
  FIXTURE_SUBJECTS,
  FIXTURE_TAGS,
  NAME_PARTS_FIRST,
  NAME_PARTS_SECOND,
  SIMULATED_LATENCY_MS,
} from './fixtureRooms.constants';

import type { RoomsDataSource } from '@/features/rooms/api/roomsDataSource.types';
import type { Room, RoomsSnapshot } from '@/features/rooms/model/room.types';

const pickCyclic = <Item>(items: readonly Item[], index: number): Item => {
  const item = items[index % items.length];

  if (item === undefined) {
    throw new Error('pickCyclic called with an empty list');
  }

  return item;
};

const createFixtureRoom = (index: number, username: string, fetchedAt: number): Room => {
  // Viewer counts drift a little per refresh so periodic refetches are visible in the UI.
  const refreshDrift = Math.floor(fetchedAt / 60_000) % 7;

  return {
    username,
    thumbnailUrl: `https://picsum.photos/seed/${username}/360/270`,
    subject: pickCyclic(FIXTURE_SUBJECTS, index),
    viewerCount: Math.max(1, 4200 - index * 97 + refreshDrift * 13),
    followerCount: 10_000 - index * 150,
    tags: [pickCyclic(FIXTURE_TAGS, index), pickCyclic(FIXTURE_TAGS, index * 3 + 1)],
    gender: pickCyclic(FIXTURE_GENDERS, index),
    isHd: index % 3 !== 0,
    isNew: index % 9 === 0,
    secondsOnline: 300 + ((index * 977) % 20_000),
    currentShow: 'public',
  };
};

export const createFixtureRooms = (fetchedAt: number): Room[] => {
  const usernames: string[] = [];

  for (const firstPart of NAME_PARTS_FIRST) {
    for (const secondPart of NAME_PARTS_SECOND) {
      usernames.push(`demo_${firstPart}_${secondPart}`);
    }
  }

  // Put the special-state rooms near the top so they are easy to reach with the D-pad.
  usernames.splice(
    2,
    0,
    FIXTURE_SPECIAL_USERNAMES.offline,
    FIXTURE_SPECIAL_USERNAMES.private,
    FIXTURE_SPECIAL_USERNAMES.blocked,
  );

  return usernames.map((username, index) => createFixtureRoom(index, username, fetchedAt));
};

const delay = (durationMs: number, signal?: AbortSignal): Promise<void> => {
  return new Promise((resolve, reject) => {
    const timeoutHandle = setTimeout(resolve, durationMs);

    signal?.addEventListener('abort', () => {
      clearTimeout(timeoutHandle);
      reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
    });
  });
};

export const createFixtureRoomsDataSource = (): RoomsDataSource => {
  return {
    mode: 'fixtures',
    fetchSnapshot: async (signal): Promise<RoomsSnapshot> => {
      await delay(SIMULATED_LATENCY_MS, signal);

      const fetchedAt = Date.now();
      const rooms = createFixtureRooms(fetchedAt);

      return { rooms, totalCount: rooms.length, droppedCount: 0, fetchedAt, isTruncated: false };
    },
  };
};
