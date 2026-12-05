// @ts-check
/**
 * Pins the CMake used by every Android module (app + native libraries) to a version whose bundled
 * ninja (>= 1.12) supports Windows long paths. AGP's default CMake 3.22.1 ships ninja 1.10, which
 * fails on React Native codegen object paths with "Filename longer than 260 characters" when the
 * project lives in a deep directory. Requires Windows long paths enabled (LongPathsEnabled=1) and
 * the SDK package `cmake;3.31.6`. Harmless on macOS/Linux.
 */
const { withProjectBuildGradle } = require('expo/config-plugins');

const MARKER = '// @generated withCmakeVersion';
const CMAKE_VERSION = '3.31.6';

const pinCmakeVersionBlock = `
${MARKER}
subprojects { subproject ->
    ['com.android.application', 'com.android.library'].each { pluginId ->
        subproject.plugins.withId(pluginId) {
            subproject.android.externalNativeBuild.cmake.version = '${CMAKE_VERSION}'
        }
    }
}
`;

/**
 * The block must run before `apply plugin: "com.facebook.react.rootproject"`, which forces `:app`
 * to be evaluated immediately; registering the callbacks afterwards is "too late to set version".
 *
 * @param {string} buildGradle
 * @returns {string}
 */
function injectBeforeRootPlugins(buildGradle) {
  if (buildGradle.includes(MARKER)) {
    return buildGradle;
  }

  const firstApplyPluginIndex = buildGradle.indexOf('apply plugin:');

  if (firstApplyPluginIndex === -1) {
    return buildGradle + pinCmakeVersionBlock;
  }

  return (
    buildGradle.slice(0, firstApplyPluginIndex) +
    pinCmakeVersionBlock.trimStart() +
    '\n' +
    buildGradle.slice(firstApplyPluginIndex)
  );
}

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withCmakeVersion = (config) =>
  withProjectBuildGradle(config, (gradleConfig) => {
    if (gradleConfig.modResults.language !== 'groovy') {
      throw new Error('withCmakeVersion: only a Groovy root build.gradle is supported');
    }

    gradleConfig.modResults.contents = injectBeforeRootPlugins(gradleConfig.modResults.contents);

    return gradleConfig;
  });

module.exports = withCmakeVersion;
