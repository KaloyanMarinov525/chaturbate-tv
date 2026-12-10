import { useNavigation } from 'expo-router';
import { useEffect, useEffectEvent } from 'react';

import type { UseScreenReturnOptions } from './useScreenReturn.types';
import type { NativeStackNavigationProp } from 'expo-router';
import type { ParamListBase } from 'expo-router/react-navigation';

/**
 * Follows a stack screen coming back to the top, e.g. when Back closes the screen above it. As the
 * screen appears, the system puts focus back on the view that last had it, overriding focus set
 * before then: set focus in `onSettled`.
 * Two events tell this, in either order. Android sends 'focus' (the screen is on top again) before
 * 'transitionEnd' (it has finished appearing); tvOS closes the screen above natively and sends
 * 'transitionEnd' first. `onSettled` waits for both. The callbacks always see the latest render.
 */
export const useScreenReturn = ({ onReturn, onSettled }: UseScreenReturnOptions): void => {
  const navigation = useNavigation<NativeStackNavigationProp<ParamListBase>>();
  const handleReturn = useEffectEvent(onReturn);
  const handleSettled = useEffectEvent(onSettled);

  useEffect(() => {
    let isOnTop = navigation.isFocused();
    let hasAppeared = false;

    const settleWhenBothArrived = () => {
      if (isOnTop && hasAppeared) {
        handleSettled();
      }
    };

    const unsubscribeBlur = navigation.addListener('blur', () => {
      isOnTop = false;
      hasAppeared = false;
    });
    const unsubscribeFocus = navigation.addListener('focus', () => {
      isOnTop = true;
      handleReturn();
      settleWhenBothArrived();
    });
    const unsubscribeTransitionEnd = navigation.addListener('transitionEnd', (event) => {
      if (!event.data.closing) {
        hasAppeared = true;
        settleWhenBothArrived();
      }
    });

    return () => {
      unsubscribeBlur();
      unsubscribeFocus();
      unsubscribeTransitionEnd();
    };
  }, [navigation]);
};
