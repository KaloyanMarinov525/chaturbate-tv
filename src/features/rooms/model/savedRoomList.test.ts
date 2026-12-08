import { createTestRoom } from './room.fixtures';
import { createTestSavedRoom } from './savedRoom.fixtures';
import {
  addLiveStatus,
  decodeSavedRooms,
  encodeSavedRooms,
  refreshSavedRooms,
} from './savedRoomList';

describe('decodeSavedRooms', () => {
  it('round-trips an encoded list', () => {
    const savedRooms = [createTestSavedRoom('alpha'), createTestSavedRoom('beta', 2)];

    expect(decodeSavedRooms(encodeSavedRooms(savedRooms))).toEqual(savedRooms);
  });

  it('returns an empty list for missing, malformed or unknown-version documents', () => {
    expect(decodeSavedRooms(undefined)).toEqual([]);
    expect(decodeSavedRooms('{not json')).toEqual([]);
    expect(decodeSavedRooms(JSON.stringify({ version: 99, entries: [] }))).toEqual([]);
    expect(decodeSavedRooms(JSON.stringify([createTestSavedRoom('alpha')]))).toEqual([]);
  });

  it('skips invalid entries, normalises usernames and drops duplicates', () => {
    // Older versions also stored a displayName; it is dropped on load.
    const rawValue = JSON.stringify({
      version: 1,
      entries: [
        {
          username: '  Alpha ',
          displayName: 'Alpha',
          thumbnailUrl: 'https://img.test/a.jpg',
          savedAt: 5,
        },
        { username: '', displayName: 'Empty', thumbnailUrl: '', savedAt: 1 },
        { username: 'beta', displayName: 'Beta', savedAt: -1 },
        { username: 'alpha', displayName: 'Duplicate', thumbnailUrl: '', savedAt: 9 },
        { username: 'gamma', displayName: 'Gamma', thumbnailUrl: 42, savedAt: 3 },
      ],
    });

    expect(decodeSavedRooms(rawValue)).toEqual([
      { username: 'alpha', thumbnailUrl: 'https://img.test/a.jpg', savedAt: 5 },
      { username: 'gamma', thumbnailUrl: '', savedAt: 3 },
    ]);
  });
});

describe('refreshSavedRooms', () => {
  it('updates thumbnails of live rooms', () => {
    const savedRooms = [createTestSavedRoom('alpha'), createTestSavedRoom('beta')];
    const liveRoom = createTestRoom({
      username: 'alpha',
      thumbnailUrl: 'https://img.test/alpha.jpg',
    });

    expect(refreshSavedRooms(savedRooms, new Map([['alpha', liveRoom]]))[0]).toEqual({
      username: 'alpha',
      thumbnailUrl: 'https://img.test/alpha.jpg',
      savedAt: 1,
    });
  });

  it('returns the same array when nothing changed', () => {
    const savedRooms = [createTestSavedRoom('alpha')];
    const sameRoom = createTestRoom({ username: 'alpha', thumbnailUrl: '' });

    expect(refreshSavedRooms(savedRooms, new Map([['alpha', sameRoom]]))).toBe(savedRooms);
    expect(refreshSavedRooms(savedRooms, new Map())).toBe(savedRooms);
  });
});

describe('addLiveStatus', () => {
  const savedRooms = [
    createTestSavedRoom('offline_first'),
    createTestSavedRoom('live_second'),
    createTestSavedRoom('gone'),
  ];

  it('puts live rooms first with feed data and keeps saved order within each group', () => {
    const liveRoom = createTestRoom({ username: 'live_second', viewerCount: 42 });
    const roomsWithStatus = addLiveStatus(savedRooms, new Map([['live_second', liveRoom]]));

    expect(roomsWithStatus.map(({ room, liveStatus }) => [room.username, liveStatus])).toEqual([
      ['live_second', 'live'],
      ['offline_first', 'offline'],
      ['gone', 'offline'],
    ]);
    expect(roomsWithStatus[0]?.room).toBe(liveRoom);
  });

  it('reports an unknown status before the feed has loaded', () => {
    expect(addLiveStatus(savedRooms, null).map(({ liveStatus }) => liveStatus)).toEqual([
      'unknown',
      'unknown',
      'unknown',
    ]);
  });
});
