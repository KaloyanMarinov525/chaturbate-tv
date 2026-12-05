// @ts-check
/**
 * Debug builds install as a separate app next to the sideloaded release build:
 *
 * 1. `applicationIdSuffix '.dev'` on the debug build type. Debug and release builds are signed with
 *    different keys, so with one package name each would block the other's install
 *    (INSTALL_FAILED_UPDATE_INCOMPATIBLE). `npm run android` passes the matching
 *    `--app-id com.chaturbatetv.app.dev` so Expo launches the dev app.
 * 2. A debug-only strings.xml names it "<app name> Dev" in the launcher.
 *
 * The dev app has its own storage, so its favourites and recents are separate.
 */
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');

const { withAppBuildGradle, withDangerousMod } = require('expo/config-plugins');

const MARKER = '// @generated withDevVariant';
const APPLICATION_ID_SUFFIX = '.dev';

/**
 * @param {string} buildGradle
 * @returns {string}
 */
function injectApplicationIdSuffix(buildGradle) {
  if (buildGradle.includes(MARKER)) {
    return buildGradle;
  }

  const debugBuildTypePattern = /(buildTypes\s*\{\s*debug\s*\{)/;

  if (!debugBuildTypePattern.test(buildGradle)) {
    throw new Error('withDevVariant: could not find `buildTypes { debug {` in app/build.gradle');
  }

  return buildGradle.replace(
    debugBuildTypePattern,
    `$1\n            ${MARKER}\n            applicationIdSuffix '${APPLICATION_ID_SUFFIX}'`,
  );
}

/**
 * @param {string} text
 * @returns {string}
 */
function escapeStringResource(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'");
}

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withDevVariant = (config) => {
  const withSuffix = withAppBuildGradle(config, (gradleConfig) => {
    if (gradleConfig.modResults.language !== 'groovy') {
      throw new Error('withDevVariant: only Groovy app/build.gradle is supported');
    }

    gradleConfig.modResults.contents = injectApplicationIdSuffix(gradleConfig.modResults.contents);

    return gradleConfig;
  });

  return withDangerousMod(withSuffix, [
    'android',
    (modConfig) => {
      const valuesDirectory = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'debug',
        'res',
        'values',
      );
      const devAppName = escapeStringResource(`${modConfig.name} Dev`);

      mkdirSync(valuesDirectory, { recursive: true });
      writeFileSync(
        path.join(valuesDirectory, 'strings.xml'),
        [
          '<?xml version="1.0" encoding="utf-8"?>',
          `<!-- ${MARKER.slice(3)}: launcher name of debug builds -->`,
          '<resources>',
          `    <string name="app_name">${devAppName}</string>`,
          '</resources>',
          '',
        ].join('\n'),
      );

      return modConfig;
    },
  ]);
};

module.exports = withDevVariant;
