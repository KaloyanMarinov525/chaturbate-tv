import { Platform, TVEventControl } from 'react-native';

let isMenuKeyEnabled = false;

/**
 * On tvOS the Menu key leaves the app unless the app opts in, in which case it reaches the
 * navigator as Back. Opt in whenever a screen is shown over Home (Search, Player) and opt out on
 * Home, so Menu there still goes to the tvOS home screen. Android's Back key needs nothing.
 * Driven by the root layout from the current path rather than per screen, so Player closing over
 * Search cannot switch it off while Search is still shown.
 */
export function syncTvMenuKey(isAboveHome: boolean): void {
  if (Platform.OS !== 'ios' || !Platform.isTV) {
    return;
  }

  if (isAboveHome === isMenuKeyEnabled) {
    return;
  }

  isMenuKeyEnabled = isAboveHome;

  if (isAboveHome) {
    TVEventControl.enableTVMenuKey();
  } else {
    TVEventControl.disableTVMenuKey();
  }
}
