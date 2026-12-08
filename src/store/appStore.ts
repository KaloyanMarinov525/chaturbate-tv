import { LIBRARY_STORAGE_ID } from '@/features/library/store/libraryPersistence.constants';
import { roomsDataSource } from '@/services/appServices';
import { createMmkvKeyValueStore } from '@/services/storage/mmkvKeyValueStore';

import { createDevToolsEnhancer } from './devTools';
import { createAppStore } from './store';

/** The app's single store: the library saved in MMKV, rooms from the configured data source. */
export const appStore = createAppStore({
  libraryStorage: createMmkvKeyValueStore(LIBRARY_STORAGE_ID),
  roomsDataSource,
  devToolsEnhancer: createDevToolsEnhancer(),
});
