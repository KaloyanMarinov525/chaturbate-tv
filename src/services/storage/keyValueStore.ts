import type { KeyValueStore } from './keyValueStore.types';

export const createMemoryKeyValueStore = (
  initialValues: Readonly<Record<string, string>> = {},
): KeyValueStore => {
  const values = new Map(Object.entries(initialValues));

  return {
    getString: (key) => values.get(key),
    setString: (key, value) => {
      values.set(key, value);
    },
    remove: (key) => {
      values.delete(key);
    },
  };
};
