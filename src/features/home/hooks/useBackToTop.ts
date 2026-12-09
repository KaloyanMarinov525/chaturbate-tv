import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

import { SCROLLED_DOWN_THRESHOLD_DP } from './useBackToTop.constants';

import type { UseBackToTopOptions } from './useBackToTop.types';

/**
 * The usual TV launcher pattern: Back on a scrolled-down home screen returns to the top first;
 * Back at the top leaves the app. Active only while the screen is focused, so the player and
 * search keep their normal Back.
 * On tvOS the Menu key only reaches BackHandler when the TV menu key is enabled, which the root
 * screen leaves off, so there Menu always leaves the app.
 */
export const useBackToTop = ({ getScrollOffset, returnToTop }: UseBackToTopOptions): void => {
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
        if (getScrollOffset() <= SCROLLED_DOWN_THRESHOLD_DP) {
          return false;
        }

        returnToTop();

        return true;
      });

      return () => {
        subscription.remove();
      };
    }, [getScrollOffset, returnToTop]),
  );
};
