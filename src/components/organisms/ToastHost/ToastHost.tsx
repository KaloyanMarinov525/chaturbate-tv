import { useEffect } from 'react';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppText } from '@/components/atoms/AppText';
import { useToastStore } from '@/features/toast/store/toastStore';

import { FADE_DURATION_MS, TOAST_VISIBLE_MS } from './ToastHost.constants';
import { styles } from './ToastHost.styles';

/** Renders the current toast above every screen. Never focusable, so it cannot steal TV focus. */
export const ToastHost = () => {
  const current = useToastStore((state) => state.current);
  const dismissToast = useToastStore((state) => state.dismissToast);

  useEffect(() => {
    if (current === null) {
      return;
    }

    const hideHandle = setTimeout(() => {
      dismissToast(current.id);
    }, TOAST_VISIBLE_MS);

    return () => {
      clearTimeout(hideHandle);
    };
  }, [current, dismissToast]);

  if (current === null) {
    return null;
  }

  // Keyed by id, so a new toast fades in while the one it replaces fades out. Unmounting (on
  // dismiss) plays the exit fade.
  return (
    <Animated.View
      key={current.id}
      entering={FadeIn.duration(FADE_DURATION_MS)}
      exiting={FadeOut.duration(FADE_DURATION_MS)}
      style={styles.toast}
      pointerEvents="none"
    >
      <AppText variant="subheading">{current.text}</AppText>
    </Animated.View>
  );
};
