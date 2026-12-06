/** The few storage operations the app needs, so features never depend on MMKV directly. */
export interface KeyValueStore {
  getString: (key: string) => string | undefined;
  setString: (key: string, value: string) => void;
  remove: (key: string) => void;
}
