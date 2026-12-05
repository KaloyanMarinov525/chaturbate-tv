// @ts-check
/**
 * Android release configuration for sideloading:
 *
 * 1. Release signing: reads `credentials/keystore.properties` (gitignored) at Gradle time, so no
 *    secret ever lands in the generated android/ folder. When the file is missing the release
 *    build falls back to the debug key and Gradle prints a warning.
 * 2. ABIs: builds armeabi-v7a (many TVs run a 32-bit userland), arm64-v8a and x86_64 (emulator).
 *    `expo run:android` still narrows this to the connected device's ABI for debug builds.
 */
const { withAppBuildGradle, withGradleProperties } = require('expo/config-plugins');

const MARKER = '// @generated withAndroidReleaseConfig';
const RELEASE_ARCHITECTURES = 'armeabi-v7a,arm64-v8a,x86_64';
const KEYSTORE_PROPERTIES_PATH = '../credentials/keystore.properties';

const releaseSigningConfigBlock = `
        ${MARKER}
        release {
            def keystorePropertiesFile = rootProject.file('${KEYSTORE_PROPERTIES_PATH}')
            if (keystorePropertiesFile.exists()) {
                def keystoreProperties = new Properties()
                keystorePropertiesFile.withInputStream { stream -> keystoreProperties.load(stream) }
                storeFile rootProject.file('../credentials/' + keystoreProperties['storeFile'])
                storePassword keystoreProperties['storePassword']
                keyAlias keystoreProperties['keyAlias']
                keyPassword keystoreProperties['keyPassword']
            }
        }`;

const releaseSigningSelection = `${MARKER}
            if (rootProject.file('${KEYSTORE_PROPERTIES_PATH}').exists()) {
                signingConfig signingConfigs.release
            } else {
                logger.warn('credentials/keystore.properties not found: signing release build with the DEBUG key.')
                signingConfig signingConfigs.debug
            }`;

/**
 * @param {string} buildGradle
 * @returns {string}
 */
function injectReleaseSigning(buildGradle) {
  if (buildGradle.includes(MARKER)) {
    return buildGradle;
  }

  const signingConfigsAnchor = 'signingConfigs {';
  const signingConfigsIndex = buildGradle.indexOf(signingConfigsAnchor);

  if (signingConfigsIndex === -1) {
    throw new Error(
      'withAndroidReleaseConfig: could not find `signingConfigs {` in app/build.gradle',
    );
  }

  const insertionIndex = signingConfigsIndex + signingConfigsAnchor.length;
  const withSigningConfig =
    buildGradle.slice(0, insertionIndex) +
    releaseSigningConfigBlock +
    buildGradle.slice(insertionIndex);

  const buildTypesIndex = withSigningConfig.indexOf('buildTypes {');

  if (buildTypesIndex === -1) {
    throw new Error('withAndroidReleaseConfig: could not find `buildTypes {` in app/build.gradle');
  }

  const beforeBuildTypes = withSigningConfig.slice(0, buildTypesIndex);
  const buildTypesSection = withSigningConfig.slice(buildTypesIndex);
  const releaseBuildTypePattern = /(release\s*\{[^}]*?)signingConfig signingConfigs\.debug/;

  if (!releaseBuildTypePattern.test(buildTypesSection)) {
    throw new Error(
      'withAndroidReleaseConfig: could not find the release build type signing line in app/build.gradle',
    );
  }

  return (
    beforeBuildTypes +
    buildTypesSection.replace(releaseBuildTypePattern, `$1${releaseSigningSelection}`)
  );
}

/** @type {import('expo/config-plugins').ConfigPlugin} */
const withAndroidReleaseConfig = (config) => {
  const withSigning = withAppBuildGradle(config, (gradleConfig) => {
    if (gradleConfig.modResults.language !== 'groovy') {
      throw new Error('withAndroidReleaseConfig: only Groovy app/build.gradle is supported');
    }

    gradleConfig.modResults.contents = injectReleaseSigning(gradleConfig.modResults.contents);

    return gradleConfig;
  });

  return withGradleProperties(withSigning, (propertiesConfig) => {
    const otherProperties = propertiesConfig.modResults.filter(
      (item) => !(item.type === 'property' && item.key === 'reactNativeArchitectures'),
    );

    propertiesConfig.modResults = [
      ...otherProperties,
      { type: 'property', key: 'reactNativeArchitectures', value: RELEASE_ARCHITECTURES },
    ];

    return propertiesConfig;
  });
};

module.exports = withAndroidReleaseConfig;
