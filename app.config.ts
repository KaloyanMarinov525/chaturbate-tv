// Lets Node load the TypeScript config plugins in plugins/ (Expo's documented setup).
import 'tsx/cjs';

import type { ConfigContext, ExpoConfig } from 'expo/config';

const APP_IDENTIFIER = 'com.chaturbatetv.app';
const BACKGROUND_COLOR = '#0B0B12';
const GENERATED_ASSETS = './assets/generated';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Chaturbate TV',
  slug: 'chaturbate-tv',
  version: '1.0.0',
  // Deep-link scheme for Expo Router, e.g. chaturbatetv://player/<username>.
  scheme: 'chaturbatetv',
  orientation: 'landscape',
  icon: `${GENERATED_ASSETS}/icon.png`,
  userInterfaceStyle: 'dark',
  backgroundColor: BACKGROUND_COLOR,
  android: {
    package: APP_IDENTIFIER,
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: `${GENERATED_ASSETS}/adaptive-icon-foreground.png`,
      backgroundColor: BACKGROUND_COLOR,
    },
    predictiveBackGestureEnabled: false,
  },
  ios: {
    bundleIdentifier: APP_IDENTIFIER,
  },
  experiments: {
    // Generates types for every route in src/app, so `router.push('/nope')` fails typecheck.
    typedRoutes: true,
  },
  plugins: [
    // Routes load up front: `unstable_settings` (the Home anchor in src/app/_layout.tsx) does not
    // work with async routes. Already the native default in SDK 58; explicit so it stays that way.
    ['expo-router', { asyncRoutes: false }],
    [
      '@react-native-tvos/config-tv',
      {
        isTV: true,
        androidTVRequired: true,
        // The minimum Expo SDK 58 supports: with a lower one the Xcode build fails.
        tvosDeploymentTarget: '16.4',
        androidTVBanner: `${GENERATED_ASSETS}/tv-banner.png`,
        androidTVIcon: `${GENERATED_ASSETS}/tv-icon.png`,
        appleTVImages: {
          icon: `${GENERATED_ASSETS}/appletv-icon-1280x768.png`,
          iconSmall: `${GENERATED_ASSETS}/appletv-icon-400x240.png`,
          iconSmall2x: `${GENERATED_ASSETS}/appletv-icon-800x480.png`,
          topShelf: `${GENERATED_ASSETS}/appletv-topshelf-1920x720.png`,
          topShelf2x: `${GENERATED_ASSETS}/appletv-topshelf-3840x1440.png`,
          topShelfWide: `${GENERATED_ASSETS}/appletv-topshelf-wide-2320x720.png`,
          topShelfWide2x: `${GENERATED_ASSETS}/appletv-topshelf-wide-4640x1440.png`,
        },
      },
    ],
    [
      'react-native-video',
      {
        enableNotificationControls: false,
        enableBackgroundAudio: false,
        enableADSExtension: false,
        enableCacheExtension: false,
        enableAndroidPictureInPicture: false,
        androidExtensions: {
          useExoplayerHls: true,
          useExoplayerDash: false,
          useExoplayerSmoothStreaming: false,
          useExoplayerRtsp: false,
        },
      },
    ],
    // Dev builds only: React Native DevTools' "Expo Network" tab lists the app's requests. On a TV
    // the floating tools button cannot be reached, and a menu or onboarding popup at launch would
    // take focus from the app; the dev menu still opens with Menu, Ctrl+M or `m` in Metro.
    ['expo-dev-client', { toolsButton: false, skipOnboarding: true, showMenuAtLaunch: false }],
    './plugins/withAndroidReleaseConfig.ts',
    './plugins/withDevVariant.ts',
    './plugins/withDebugProxyTrust.ts',
    './plugins/withMockSiteCleartext.ts',
    './plugins/withCmakeVersion.ts',
  ],
});
