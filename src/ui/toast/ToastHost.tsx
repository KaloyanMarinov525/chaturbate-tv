import { useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { AppText } from '../AppText';
import { colors, radii, spacing, tvSafeArea } from '../theme';

import { useToastStore } from './toastStore';

const TOAST_VISIBLE_MS = 2_200;
const FADE_DURATION_MS = 180;

/** Renders the current toast above every screen. Never focusable, so it cannot steal TV focus. */
export function ToastHost() {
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
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: tvSafeArea.vertical,
    right: tvSafeArea.horizontal,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
