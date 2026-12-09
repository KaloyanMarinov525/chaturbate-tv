import { usePathname } from 'expo-router';
import { useEffect } from 'react';
import { TVEventControl } from 'react-native';

import { IS_TVOS } from '@/theme/platform.constants';

import { HOME_PATH } from './useTvMenuKey.constants';

/**
 * On tvOS the Menu key leaves the app unless the app opts in, in which case it reaches the
 * navigator as Back. Opts in while a screen is shown over Home (Search, Player) and out on Home,
 * so Menu there still goes to the tvOS home screen. Android's Back key needs nothing.
 * Used once, in the root layout, and driven by the current path rather than per screen, so Player
 * closing over Search cannot switch it off while Search is still shown.
 */
export const useTvMenuKey = (): void => {
  const isAboveHome = usePathname() !== HOME_PATH;

  useEffect(() => {
    if (!IS_TVOS || !isAboveHome) {
      return;
    }

    TVEventControl.enableTVMenuKey();

    return () => {
      TVEventControl.disableTVMenuKey();
    };
  }, [isAboveHome]);
};
