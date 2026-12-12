/**
 * Lets a release build reach the mock site (scripts/serve-mock-site.mjs), which answers over plain
 * HTTP: Android release builds refuse cleartext traffic by default. Only while
 * EXPO_PUBLIC_SITE_ORIGIN is an http:// origin (prebuild reads .env), so a build for the real site
 * stays HTTPS-only. Debug builds allow cleartext already, for Metro (withDebugProxyTrust.ts).
 * tvOS needs nothing: Expo allows local networking there, and the mock site is on localhost.
 */
import { AndroidConfig, withAndroidManifest } from 'expo/config-plugins';

import type { ConfigPlugin } from 'expo/config-plugins';

const withMockSiteCleartext: ConfigPlugin = (config) =>
  withAndroidManifest(config, (modConfig) => {
    if (process.env.EXPO_PUBLIC_SITE_ORIGIN?.trim().startsWith('http://')) {
      const application = AndroidConfig.Manifest.getMainApplicationOrThrow(modConfig.modResults);

      application.$['android:usesCleartextTraffic'] = 'true';
    }

    return modConfig;
  });

export default withMockSiteCleartext;
