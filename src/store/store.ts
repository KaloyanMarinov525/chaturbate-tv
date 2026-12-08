import { configureStore, createListenerMiddleware } from '@reduxjs/toolkit';

import { FAVOURITES_STORAGE_KEY } from '@/features/favourites/store/favouritesSlice.constants';
import { RECENTS_STORAGE_KEY } from '@/features/recents/store/recentsSlice.constants';
import { roomsApi } from '@/features/rooms/api/roomsApi';
import { decodeSavedRooms } from '@/features/rooms/model/savedRoomList';

import { startAppListeners } from './listeners';
import { rootReducer } from './rootReducer';

import type { AppDispatch, AppExtra, CreateAppStoreOptions, RootState } from './store.types';

/** Builds the app's Redux store; the app makes one (appStore), tests make their own. */
export function createAppStore({
  savedRoomsStorage,
  roomsDataSource,
  devToolsEnhancer,
}: CreateAppStoreOptions) {
  const extra: AppExtra = { roomsDataSource };
  const listenerMiddleware = createListenerMiddleware({ extra });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      favourites: decodeSavedRooms(savedRoomsStorage.getString(FAVOURITES_STORAGE_KEY)),
      recents: decodeSavedRooms(savedRoomsStorage.getString(RECENTS_STORAGE_KEY)),
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: { extraArgument: extra },
        // The snapshot holds thousands of rooms (plain data, parsed with zod): walking it in the
        // cache after every action, and in the action that delivers it, takes hundreds of ms in
        // dev builds. RTK Query only ever replaces it whole, so there is nothing to catch there.
        immutableCheck: { ignoredPaths: [roomsApi.reducerPath] },
        serializableCheck: {
          ignoredPaths: [roomsApi.reducerPath],
          // The first two are RTK's defaults, which this list replaces.
          ignoredActionPaths: ['meta.arg', 'meta.baseQueryMeta', 'payload.rooms'],
        },
      })
        .prepend(listenerMiddleware.middleware)
        .concat(roomsApi.middleware),
    // RTK's own setup looks for the browser extension, which cannot see a TV app.
    devTools: false,
    // DevTools goes last, so it records the actions that reach the reducers.
    enhancers: (getDefaultEnhancers) =>
      devToolsEnhancer ? getDefaultEnhancers().concat(devToolsEnhancer) : getDefaultEnhancers(),
  });

  startAppListeners(
    listenerMiddleware.startListening.withTypes<RootState, AppDispatch, AppExtra>(),
    savedRoomsStorage,
  );

  return store;
}
