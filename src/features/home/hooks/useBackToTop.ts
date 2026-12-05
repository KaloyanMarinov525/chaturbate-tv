import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

/** Below this the header is still on screen, so Back exits instead of scrolling. */
const SCROLLED_DOWN_THRESHOLD_DP = 48;

export interface UseBackToTopOptions {
  getScrollOffset: () => number;
  /** Scrolls to the top and puts focus back where the screen starts (first card of the first row). */
  returnToTop: () => void;
}

/**
 * The usual TV launcher pattern: Back on a scrolled-down home screen returns to the top first;
 * Back at the top leaves the app. Active only while the screen is focused, so the player and
 * search keep their normal Back.
 * On tvOS the Menu key only reaches BackHandler when the TV menu key is enabled, which the root
 * screen leaves off, so there Menu always leaves the app.
 */
export function useBackToTop({ getScrollOffset, returnToTop }: UseBackToTopOptions): void {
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
}
