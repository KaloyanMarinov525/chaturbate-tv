import { selectFavouriteRooms } from '@/features/favourites/store/favouritesSelectors';
import { selectFavourites } from '@/features/favourites/store/favouritesSlice';
import { toggleFavouriteWithToast } from '@/features/favourites/store/favouritesThunks';
import { selectVisibleUsernames } from '@/features/home/store/homeSelectors';
import { genderChanged } from '@/features/home/store/roomFiltersSlice';
import { selectQueuePosition } from '@/features/player/store/playbackSessionSelectors';
import { sessionStarted } from '@/features/player/store/playbackSessionSlice';
import {
  consumeFocusRestoreTarget,
  zapInSession,
} from '@/features/player/store/playbackSessionThunks';
import { recentRecorded, selectRecents } from '@/features/recents/store/recentsSlice';
import { FeedError } from '@/features/rooms/api/feedError';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { createTestRoom, createTestSnapshot } from '@/features/rooms/model/room.fixtures';
import { decodeSavedRooms, encodeSavedRooms } from '@/features/rooms/model/savedRoomList';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';
import { selectCurrentToast } from '@/features/toast/store/toastSlice';
import { createMemoryKeyValueStore } from '@/services/storage/keyValueStore';

import { createAppStore } from './store';

import type { AppStore } from './store.types';
import type { RoomsDataSource } from '@/features/rooms/api/roomsDataSource.types';
import type { RoomsSnapshot } from '@/features/rooms/model/room.types';
import type { SavedRoom } from '@/features/rooms/model/savedRoom.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';

const ALICE = createTestRoom({ username: 'alice', gender: 'female', thumbnailUrl: 'fresh.jpg' });
const CARL = createTestRoom({ username: 'carl', gender: 'male' });
const SNAPSHOT: RoomsSnapshot = { ...createTestSnapshot(0), rooms: [ALICE, CARL], totalCount: 2 };
const SAVED_ALICE: SavedRoom = { username: 'alice', thumbnailUrl: 'old.jpg', savedAt: 1 };
const BRAVO: SavedRoom = { username: 'bravo', thumbnailUrl: '', savedAt: 2 };

const stores: AppStore[] = [];

function createStore(
  savedRoomsStorage: KeyValueStore,
  fetchSnapshot: RoomsDataSource['fetchSnapshot'] = () => Promise.resolve(SNAPSHOT),
): AppStore {
  const store = createAppStore({
    savedRoomsStorage,
    roomsDataSource: { mode: 'fixtures', fetchSnapshot },
  });

  stores.push(store);

  return store;
}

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
  it('starts with the saved favourites and saves changes back, with a toast', () => {
    const storage = createMemoryKeyValueStore({
      favourites: encodeSavedRooms([SAVED_ALICE]),
    });
    const store = createStore(storage);

    expect(selectFavourites(store.getState())).toEqual([SAVED_ALICE]);
    expect(store.dispatch(toggleFavouriteWithToast(BRAVO))).toBe(true);
    expect(decodeSavedRooms(storage.getString('favourites'))).toEqual([BRAVO, SAVED_ALICE]);
    expect(selectCurrentToast(store.getState())?.text).toContain('bravo added to favourites');
  });

  it('saves recents apart from favourites, writing only the list that changed', () => {
    const storage = createMemoryKeyValueStore({ recents: encodeSavedRooms([SAVED_ALICE]) });
    const setString = jest.spyOn(storage, 'setString');
    const store = createStore(storage);

    store.dispatch(recentRecorded(BRAVO));

    expect(selectRecents(store.getState())).toEqual([BRAVO, SAVED_ALICE]);
    expect(selectFavourites(store.getState())).toEqual([]);
    expect(setString.mock.calls).toEqual([['recents', encodeSavedRooms([BRAVO, SAVED_ALICE])]]);
  });

  it('serves the snapshot to the selectors and refreshes saved thumbnails from it', async () => {
    const storage = createMemoryKeyValueStore({
      favourites: encodeSavedRooms([SAVED_ALICE]),
    });
    const store = createStore(storage);

    await store.dispatch(
      roomsApi.endpoints.getRoomsSnapshot.initiate(undefined, { subscribe: false }),
    );
    store.dispatch(genderChanged('male'));

    expect(selectVisibleUsernames(store.getState())).toEqual(['carl']);
    expect(selectRoomIndex(store.getState())?.get('alice')).toBe(ALICE);
    expect(selectFavouriteRooms(store.getState())[0]?.liveStatus).toBe('live');
    expect(decodeSavedRooms(storage.getString('favourites'))[0]?.thumbnailUrl).toBe('fresh.jpg');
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
