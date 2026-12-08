import { roomsDataSource } from '@/services/appServices';
import { createMmkvKeyValueStore } from '@/services/storage/mmkvKeyValueStore';

import { SAVED_ROOMS_STORAGE_ID } from './appStore.constants';
import { createDevToolsEnhancer } from './devTools';
import { createAppStore } from './store';

/** The app's single store: favourites and recents saved in MMKV, rooms from the configured data source. */
export const appStore = createAppStore({
  savedRoomsStorage: createMmkvKeyValueStore(SAVED_ROOMS_STORAGE_ID),
  roomsDataSource,
  devToolsEnhancer: createDevToolsEnhancer(),
});
