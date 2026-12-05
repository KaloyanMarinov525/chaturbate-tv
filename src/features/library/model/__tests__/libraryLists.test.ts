import { createTestRoom } from '../../../rooms/testing/createTestRoom';
import {
  decodeLibraryDocument,
  encodeLibraryDocument,
  recordRecentEntry,
  refreshEntriesFromFeed,
  toggleEntry,
  toLibraryRooms,
} from '../libraryLists';

import type { LibraryEntry } from '../libraryEntry';

function createEntry(username: string, savedAt = 1): LibraryEntry {
  return { username, displayName: username, thumbnailUrl: '', savedAt };
}

describe('decodeLibraryDocument', () => {
  it('round-trips an encoded list', () => {
    const entries = [createEntry('alpha'), createEntry('beta', 2)];

    expect(decodeLibraryDocument(encodeLibraryDocument(entries))).toEqual(entries);
  });

  it('returns an empty list for missing, malformed or unknown-version documents', () => {
    expect(decodeLibraryDocument(undefined)).toEqual([]);
    expect(decodeLibraryDocument('{not json')).toEqual([]);
    expect(decodeLibraryDocument(JSON.stringify({ version: 99, entries: [] }))).toEqual([]);
    expect(decodeLibraryDocument(JSON.stringify([createEntry('alpha')]))).toEqual([]);
  });

  it('skips invalid entries, normalises usernames and drops duplicates', () => {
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

    expect(decodeLibraryDocument(rawValue)).toEqual([
      {
        username: 'alpha',
        displayName: 'Alpha',
        thumbnailUrl: 'https://img.test/a.jpg',
        savedAt: 5,
      },
      { username: 'gamma', displayName: 'Gamma', thumbnailUrl: '', savedAt: 3 },
    ]);
  });
});

describe('toggleEntry', () => {
  it('adds new entries to the front and removes existing ones', () => {
    const entries = [createEntry('alpha')];
    const added = toggleEntry(entries, createEntry('beta'));

    expect(added.map((entry) => entry.username)).toEqual(['beta', 'alpha']);
    expect(toggleEntry(added, createEntry('alpha')).map((entry) => entry.username)).toEqual([
      'beta',
    ]);
  });

  it('respects the limit', () => {
    const entries = [createEntry('alpha'), createEntry('beta')];

    expect(toggleEntry(entries, createEntry('gamma'), 2).map((entry) => entry.username)).toEqual([
      'gamma',
      'alpha',
    ]);
  });
});

describe('recordRecentEntry', () => {
  it('moves a re-watched room to the front without duplicating it', () => {
    const entries = [createEntry('alpha'), createEntry('beta'), createEntry('gamma')];

    expect(
      recordRecentEntry(entries, createEntry('gamma', 9)).map((entry) => entry.username),
    ).toEqual(['gamma', 'alpha', 'beta']);
  });

  it('keeps only the newest entries', () => {
    const entries = [createEntry('alpha'), createEntry('beta')];

    expect(
      recordRecentEntry(entries, createEntry('gamma'), 2).map((entry) => entry.username),
    ).toEqual(['gamma', 'alpha']);
  });
});

describe('refreshEntriesFromFeed', () => {
  it('updates names and thumbnails of live rooms', () => {
    const entries = [createEntry('alpha'), createEntry('beta')];
    const liveRoom = createTestRoom({
      username: 'alpha',
      displayName: 'Alpha Live',
      thumbnailUrl: 'https://img.test/alpha.jpg',
    });

    expect(refreshEntriesFromFeed(entries, new Map([['alpha', liveRoom]]))[0]).toEqual({
      username: 'alpha',
      displayName: 'Alpha Live',
      thumbnailUrl: 'https://img.test/alpha.jpg',
      savedAt: 1,
    });
  });

  it('returns the same array when nothing changed', () => {
    const entries = [createEntry('alpha')];
    const sameRoom = createTestRoom({ username: 'alpha', displayName: 'alpha', thumbnailUrl: '' });

    expect(refreshEntriesFromFeed(entries, new Map([['alpha', sameRoom]]))).toBe(entries);
    expect(refreshEntriesFromFeed(entries, new Map())).toBe(entries);
  });
});

describe('toLibraryRooms', () => {
  const entries = [createEntry('offline_first'), createEntry('live_second'), createEntry('gone')];

  it('puts live rooms first with feed data and keeps saved order within each group', () => {
    const liveRoom = createTestRoom({ username: 'live_second', viewerCount: 42 });
    const libraryRooms = toLibraryRooms(entries, new Map([['live_second', liveRoom]]));

    expect(libraryRooms.map(({ room, liveStatus }) => [room.username, liveStatus])).toEqual([
      ['live_second', 'live'],
      ['offline_first', 'offline'],
      ['gone', 'offline'],
    ]);
    expect(libraryRooms[0]?.room).toBe(liveRoom);
  });

  it('reports an unknown status before the feed has loaded', () => {
    expect(toLibraryRooms(entries, null).map(({ liveStatus }) => liveStatus)).toEqual([
      'unknown',
      'unknown',
      'unknown',
    ]);
  });
});
