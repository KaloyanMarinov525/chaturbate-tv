/**
 * Makes a keyboard's Escape key act as the remote's Back key.
 *
 * The Android emulator (and a USB/Bluetooth keyboard on the TV) sends KEYCODE_ESCAPE. Android only
 * falls back to Back for Escape when no view handles it, and the React Native views do, so Esc
 * did nothing in the app. MainActivity now rewrites Escape to Back before dispatching, so
 * navigation, BackHandler and the on-screen keyboard all treat both keys the same.
 */
import { withMainActivity } from 'expo/config-plugins';

import type { ConfigPlugin } from 'expo/config-plugins';

const MARKER = '// @generated withEscapeAsBack';
const KEY_EVENT_IMPORT = 'import android.view.KeyEvent';

const DISPATCH_OVERRIDE = `
  ${MARKER}
  /** Keyboards (and the emulator) send Escape: treat it as the remote's Back key. */
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (event.keyCode == KeyEvent.KEYCODE_ESCAPE) {
      return super.dispatchKeyEvent(
        KeyEvent(
          event.downTime,
          event.eventTime,
          event.action,
          KeyEvent.KEYCODE_BACK,
          event.repeatCount,
          event.metaState,
          event.deviceId,
          event.scanCode,
          event.flags,
          event.source,
        ),
      )
    }

    return super.dispatchKeyEvent(event)
  }
`;

const injectEscapeAsBack = (mainActivity: string): string => {
  if (mainActivity.includes(MARKER)) {
    return mainActivity;
  }

  const classPattern = /(class MainActivity\s*:\s*ReactActivity\(\)\s*\{)/;
  const packagePattern = /^(package [\w.]+)\s*$/m;

  if (!classPattern.test(mainActivity) || !packagePattern.test(mainActivity)) {
    throw new Error('withEscapeAsBack: unexpected MainActivity.kt layout');
  }

  const withImport = mainActivity.includes(KEY_EVENT_IMPORT)
    ? mainActivity
    : mainActivity.replace(packagePattern, `$1\n\n${KEY_EVENT_IMPORT}`);

  return withImport.replace(classPattern, `$1${DISPATCH_OVERRIDE}`);
};

const withEscapeAsBack: ConfigPlugin = (config) =>
  withMainActivity(config, (activityConfig) => {
    if (activityConfig.modResults.language !== 'kt') {
      throw new Error('withEscapeAsBack: only a Kotlin MainActivity is supported');
    }

    activityConfig.modResults.contents = injectEscapeAsBack(activityConfig.modResults.contents);

    return activityConfig;
  });

export default withEscapeAsBack;
