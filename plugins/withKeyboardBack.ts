/**
 * Makes keyboard keys act as the remote's Back key:
 *
 * - Escape, always.
 * - Backspace, except while a text field (the search box) has focus, where it still deletes.
 *
 * The Android emulator and a USB/Bluetooth keyboard on the TV send these as KEYCODE_ESCAPE and
 * KEYCODE_DEL. Android only falls back to Back for Escape when no view handles it, and the React
 * Native views do, so neither key went back. MainActivity now rewrites them to KEYCODE_BACK before
 * dispatching, so navigation, BackHandler and the on-screen keyboard treat them exactly like Back.
 */
import { withMainActivity } from 'expo/config-plugins';

import type { ConfigPlugin } from 'expo/config-plugins';

const MARKER = '// @generated withKeyboardBack';
const REQUIRED_IMPORTS = ['import android.view.KeyEvent', 'import android.widget.EditText'];

const DISPATCH_OVERRIDE = `
  ${MARKER}
  /** Keyboard Escape, and Backspace outside text fields, act as the remote's Back key. */
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    val isEditingText = currentFocus is EditText
    val actsAsBack =
      event.keyCode == KeyEvent.KEYCODE_ESCAPE ||
        (event.keyCode == KeyEvent.KEYCODE_DEL && !isEditingText)

    if (actsAsBack) {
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

const injectKeyboardBack = (mainActivity: string): string => {
  if (mainActivity.includes(MARKER)) {
    return mainActivity;
  }

  const classPattern = /(class MainActivity\s*:\s*ReactActivity\(\)\s*\{)/;
  const packagePattern = /^(package [\w.]+)\s*$/m;

  if (!classPattern.test(mainActivity) || !packagePattern.test(mainActivity)) {
    throw new Error('withKeyboardBack: unexpected MainActivity.kt layout');
  }

  const missingImports = REQUIRED_IMPORTS.filter((line) => !mainActivity.includes(line));
  const withImports =
    missingImports.length === 0
      ? mainActivity
      : mainActivity.replace(packagePattern, `$1\n\n${missingImports.join('\n')}`);

  return withImports.replace(classPattern, `$1${DISPATCH_OVERRIDE}`);
};

const withKeyboardBack: ConfigPlugin = (config) =>
  withMainActivity(config, (activityConfig) => {
    if (activityConfig.modResults.language !== 'kt') {
      throw new Error('withKeyboardBack: only a Kotlin MainActivity is supported');
    }

    activityConfig.modResults.contents = injectKeyboardBack(activityConfig.modResults.contents);

    return activityConfig;
  });

export default withKeyboardBack;
