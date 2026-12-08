import type { rootReducer } from './rootReducer';
import type { createAppStore } from './store';
import type { RoomsDataSource } from '@/features/rooms/api/roomsDataSource.types';
import type { KeyValueStore } from '@/services/storage/keyValueStore.types';
import type {
  StoreEnhancer,
  ThunkAction,
  TypedStartListening,
  UnknownAction,
} from '@reduxjs/toolkit';

export type RootState = ReturnType<typeof rootReducer>;

export type AppStore = ReturnType<typeof createAppStore>;

export type AppDispatch = AppStore['dispatch'];

/** What thunks, listeners and RTK Query endpoints receive as `extra`. */
export interface AppExtra {
  roomsDataSource: RoomsDataSource;
}

export type AppThunk<TResult = void> = ThunkAction<TResult, RootState, AppExtra, UnknownAction>;

export type AppStartListening = TypedStartListening<RootState, AppDispatch, AppExtra>;

/** The store's outside world, injected so tests can use memory storage and a fake feed. */
export interface CreateAppStoreOptions {
  /** Holds the favourites and recents. */
  savedRoomsStorage: KeyValueStore;
  roomsDataSource: RoomsDataSource;
  /** Connects Redux DevTools; left out in tests. */
  devToolsEnhancer?: StoreEnhancer;
}
