import { useEffect } from 'react';
import { Platform, TVEventControl } from 'react-native';

/**
 * On tvOS the Menu key exits the app unless a screen opts in; enable it while a pushed screen is
 * shown so Menu goes back instead. Android's Back key is handled by the navigator already.
 */
export function useTvMenuKey(): void {
  useEffect(() => {
    if (Platform.OS !== 'ios' || !Platform.isTV) {
      return;
    }

    TVEventControl.enableTVMenuKey();

    return () => {
      TVEventControl.disableTVMenuKey();
    };
  }, []);
}
