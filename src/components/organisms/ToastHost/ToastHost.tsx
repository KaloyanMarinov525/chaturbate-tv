import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { useToastStore } from '../../../features/toast/store/toastStore';
import { AppText } from '../../atoms/AppText';

import { FADE_DURATION_MS, TOAST_VISIBLE_MS } from './ToastHost.constants';
import { styles } from './ToastHost.styles';

/** Renders the current toast above every screen. Never focusable, so it cannot steal TV focus. */
export const ToastHost = () => {
  const current = useToastStore((state) => state.current);
  const dismissToast = useToastStore((state) => state.dismissToast);
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (current === null) {
      return;
    }

    opacity.setValue(0);
    const fadeIn = Animated.timing(opacity, {
      toValue: 1,
      duration: FADE_DURATION_MS,
      useNativeDriver: true,
    });

    fadeIn.start();

    const hideHandle = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0,
        duration: FADE_DURATION_MS,
        useNativeDriver: true,
      }).start(() => {
        dismissToast(current.id);
      });
    }, TOAST_VISIBLE_MS);

    return () => {
      fadeIn.stop();
      clearTimeout(hideHandle);
    };
  }, [current, dismissToast, opacity]);

  if (current === null) {
    return null;
  }

  return (
    <Animated.View style={[styles.toast, { opacity }]} pointerEvents="none">
      <AppText variant="subheading">{current.text}</AppText>
    </Animated.View>
  );
};
