import { Platform, TVEventControl } from 'react-native';

let isMenuKeyEnabled = false;

/**
 * On tvOS the Menu key leaves the app unless the app opts in, in which case it reaches the
 * navigator as Back. Opt in whenever a screen is pushed over Home (Search, Player) and opt out on
 * Home, so Menu there still goes to the tvOS home screen. Android's Back key needs nothing.
 * Driven by the root navigation state rather than per screen, so Player closing over Search
 * cannot switch it off while Search is still shown.
 */
export function syncTvMenuKey(stackDepth: number): void {
  if (Platform.OS !== 'ios' || !Platform.isTV) {
    return;
  }

  const shouldEnable = stackDepth > 1;

  if (shouldEnable === isMenuKeyEnabled) {
    return;
  }

  isMenuKeyEnabled = shouldEnable;

  if (shouldEnable) {
    TVEventControl.enableTVMenuKey();
  } else {
    TVEventControl.disableTVMenuKey();
  }
}
