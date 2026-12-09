/**
 * Finds JDK 17 and the Android SDK for the scripts in this folder, the same way the release lane
 * does (fastlane/Fastfile), so nothing needs a global JAVA_HOME and a newer system Java can stay.
 */
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';

export const executableSuffix = process.platform === 'win32' ? '.exe' : '';

/** JDK 17 home: JDK17_HOME, then ~/.jdks/jdk-17, then JAVA_HOME. */
export const findJavaHome = () => {
  const candidates = [
    process.env.JDK17_HOME,
    path.join(homedir(), '.jdks', 'jdk-17'),
    process.env.JAVA_HOME,
  ].filter(Boolean);

  return candidates.find((candidate) =>
    existsSync(path.join(candidate, 'bin', `java${executableSuffix}`)),
  );
};

/** Android SDK root: ANDROID_HOME, ANDROID_SDK_ROOT, then the platform default locations. */
export const findAndroidHome = () => {
  const localAppData = process.env.LOCALAPPDATA;
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    localAppData && path.join(localAppData, 'Android', 'Sdk'),
    path.join(homedir(), 'Library', 'Android', 'sdk'),
    path.join(homedir(), 'Android', 'Sdk'),
  ].filter(Boolean);

  return candidates.find((candidate) => existsSync(path.join(candidate, 'platform-tools')));
};
