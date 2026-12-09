import { selectVisibleUsernames } from '@/features/home/store/homeSelectors';
import { genderChanged } from '@/features/home/store/roomFiltersSlice';
import { encodeLibraryDocument } from '@/features/library/model/libraryLists';
import { loadLibraryState } from '@/features/library/store/libraryPersistence';
import { selectLibraryRooms } from '@/features/library/store/librarySelectors';
import { selectLibraryEntries } from '@/features/library/store/librarySlice';
import { toggleFavourite } from '@/features/library/store/libraryThunks';
import { selectQueuePosition } from '@/features/player/store/playbackSessionSelectors';
import { sessionStarted } from '@/features/player/store/playbackSessionSlice';
import {
  consumeFocusRestoreTarget,
  zapInSession,
} from '@/features/player/store/playbackSessionThunks';
import { FeedError } from '@/features/rooms/api/feedError';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { createTestRoom, createTestSnapshot } from '@/features/rooms/model/room.fixtures';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';
import { selectCurrentToast } from '@/features/toast/store/toastSlice';
import { createMemoryKeyValueStore } from '@/services/storage/keyValueStore';

import { createAppStore } from './store';

import type { AppStore } from './store.types';
import type { LibraryEntry } from '@/features/library/model/libraryEntry.types';
import type { RoomsDataSource } from '@/features/rooms/api/roomsDataSource.types';
import type { RoomsSnapshot } from '@/features/rooms/model/room.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';

const ALICE = createTestRoom({ username: 'alice', gender: 'female', thumbnailUrl: 'fresh.jpg' });
const CARL = createTestRoom({ username: 'carl', gender: 'male' });
const SNAPSHOT: RoomsSnapshot = { ...createTestSnapshot(0), rooms: [ALICE, CARL], totalCount: 2 };
const SAVED_ALICE: LibraryEntry = { username: 'alice', thumbnailUrl: 'old.jpg', savedAt: 1 };
const BRAVO: LibraryEntry = { username: 'bravo', thumbnailUrl: '', savedAt: 2 };

const stores: AppStore[] = [];

const createStore = (
  libraryStorage: KeyValueStore,
  fetchSnapshot: RoomsDataSource['fetchSnapshot'] = () => Promise.resolve(SNAPSHOT),
): AppStore => {
  const store = createAppStore({
    libraryStorage,
    roomsDataSource: { mode: 'fixtures', fetchSnapshot },
  });

  stores.push(store);

  return store;
};

beforeEach(() => {
  // RTK batches store notifications to the next animation frame (a timer under Jest).
  jest.useFakeTimers();
});

afterEach(() => {
  // Clears RTK Query's cache timers, then flushes the pending frame before the next test.
  stores.splice(0).forEach((store) => store.dispatch(roomsApi.util.resetApiState()));
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

describe('createAppStore', () => {
  it('starts with the saved library and saves changes back, with a toast', () => {
    const storage = createMemoryKeyValueStore({
      favourites: encodeLibraryDocument([SAVED_ALICE]),
    });
    const store = createStore(storage);

    expect(selectLibraryEntries(store.getState(), 'favourites')).toEqual([SAVED_ALICE]);
    expect(store.dispatch(toggleFavourite(BRAVO))).toBe(true);
    expect(loadLibraryState(storage).favourites).toEqual([BRAVO, SAVED_ALICE]);
    expect(selectCurrentToast(store.getState())?.text).toContain('bravo added to favourites');
  });

  it('serves the snapshot to the selectors and refreshes saved thumbnails from it', async () => {
    const storage = createMemoryKeyValueStore({
      favourites: encodeLibraryDocument([SAVED_ALICE]),
    });
    const store = createStore(storage);

    await store.dispatch(
      roomsApi.endpoints.getRoomsSnapshot.initiate(undefined, { subscribe: false }),
    );
    store.dispatch(genderChanged('male'));

    expect(selectVisibleUsernames(store.getState())).toEqual(['carl']);
    expect(selectRoomIndex(store.getState())?.get('alice')).toBe(ALICE);
    expect(selectLibraryRooms(store.getState(), 'favourites')[0]?.liveStatus).toBe('live');
    expect(loadLibraryState(storage).favourites[0]?.thumbnailUrl).toBe('fresh.jpg');
  });

  it('keeps a missing campaign code as plain error data, without retrying', async () => {
    const fetchSnapshot = jest.fn<Promise<RoomsSnapshot>, [AbortSignal?]>();

    fetchSnapshot.mockRejectedValue(new FeedError('config-missing', 'no code'));

    const store = createStore(createMemoryKeyValueStore(), fetchSnapshot);

    await store.dispatch(
      roomsApi.endpoints.getRoomsSnapshot.initiate(undefined, { subscribe: false }),
    );

    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
    expect(roomsApi.endpoints.getRoomsSnapshot.select()(store.getState()).error).toEqual({
      kind: 'config-missing',
      message: 'no code',
      httpStatus: null,
    });
  });

  it('zaps through the queue and hands focus back to its list once', () => {
    const store = createStore(createMemoryKeyValueStore());

    store.dispatch(sessionStarted({ listId: 'grid', usernames: ['ann', 'ben', 'cid'], index: 2 }));

    expect(store.dispatch(zapInSession('next'))).toBe('ann');
    expect(selectQueuePosition(store.getState())).toEqual({ index: 0, total: 3 });
    expect(store.dispatch(consumeFocusRestoreTarget('search'))).toBeNull();
    expect(store.dispatch(consumeFocusRestoreTarget('grid'))).toEqual({
      listId: 'grid',
      username: 'ann',
      index: 0,
    });
    expect(store.dispatch(consumeFocusRestoreTarget('grid'))).toBeNull();
  });
});
