import { createMMKV } from 'react-native-mmkv';

import type { KeyValueStore } from './keyValueStore.types';

/** MMKV works on Android TV and tvOS (on tvOS the OS may purge it under storage pressure). */
export const createMmkvKeyValueStore = (id: string): KeyValueStore => {
  const storage = createMMKV({ id });

  return {
    getString: (key) => storage.getString(key),
    setString: (key, value) => {
      storage.set(key, value);
    },
    remove: (key) => {
      storage.remove(key);
    },
  };
};
