import { favouritesRefreshed, selectFavourites } from '@/features/favourites/store/favouritesSlice';
import { FAVOURITES_STORAGE_KEY } from '@/features/favourites/store/favouritesSlice.constants';
import { recentsRefreshed, selectRecents } from '@/features/recents/store/recentsSlice';
import { RECENTS_STORAGE_KEY } from '@/features/recents/store/recentsSlice.constants';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { encodeSavedRooms, refreshSavedRooms } from '@/features/rooms/model/savedRoomList';
import { selectRoomIndex } from '@/features/rooms/store/roomsSelectors';

import type { SavedRoomsListenerOptions } from './listeners.types';
import type { AppStartListening } from './store.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';

/** Saves a list whenever it changes, and refreshes its thumbnails from every new snapshot. */
function startSavedRoomsListeners({
  startListening,
  storage,
  storageKey,
  selectSavedRooms,
  savedRoomsRefreshed,
}: SavedRoomsListenerOptions): void {
  startListening({
    predicate: (_action, currentState, previousState) =>
      selectSavedRooms(currentState) !== selectSavedRooms(previousState),
    effect: (_action, listenerApi) => {
      storage.setString(storageKey, encodeSavedRooms(selectSavedRooms(listenerApi.getState())));
    },
  });

  startListening({
    matcher: roomsApi.endpoints.getRoomsSnapshot.matchFulfilled,
    effect: (_action, listenerApi) => {
      const state = listenerApi.getState();
      const roomIndex = selectRoomIndex(state);

      if (roomIndex === null) {
        return;
      }

      const savedRooms = selectSavedRooms(state);
      const refreshedRooms = refreshSavedRooms(savedRooms, roomIndex);

      if (refreshedRooms !== savedRooms) {
        listenerApi.dispatch(savedRoomsRefreshed(refreshedRooms));
      }
    },
  });
}

/** Side effects that follow state changes. */
export function startAppListeners(
  startListening: AppStartListening,
  savedRoomsStorage: KeyValueStore,
): void {
  startSavedRoomsListeners({
    startListening,
    storage: savedRoomsStorage,
    storageKey: FAVOURITES_STORAGE_KEY,
    selectSavedRooms: selectFavourites,
    savedRoomsRefreshed: favouritesRefreshed,
  });

  startSavedRoomsListeners({
    startListening,
    storage: savedRoomsStorage,
    storageKey: RECENTS_STORAGE_KEY,
    selectSavedRooms: selectRecents,
    savedRoomsRefreshed: recentsRefreshed,
  });
}
