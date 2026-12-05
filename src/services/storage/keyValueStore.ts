/** The few storage operations the app needs, so features never depend on MMKV directly. */
export interface KeyValueStore {
  getString: (key: string) => string | undefined;
  setString: (key: string, value: string) => void;
  remove: (key: string) => void;
}

export function createMemoryKeyValueStore(
  initialValues: Readonly<Record<string, string>> = {},
): KeyValueStore {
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
}
