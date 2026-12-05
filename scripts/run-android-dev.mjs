#!/usr/bin/env node
/**
 * Builds, installs and launches the debug app ("Chaturbate TV Dev", com.chaturbatetv.app.dev) and
 * starts Metro: `expo run:android` with JDK 17 and the Android SDK set for this process only.
 *
 *   npm run android                       # the running emulator or connected device
 *   npm run android -- --device <name>    # other expo run:android flags pass through
 *
 * The package suffix comes from plugins/withDevVariant.ts.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { findAndroidHome, findJavaHome } from './toolchain.mjs';

const DEV_APPLICATION_ID = 'com.chaturbatetv.app.dev';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const expoCli = path.join(projectRoot, 'node_modules', 'expo', 'bin', 'cli');
const javaHome = findJavaHome();
const androidHome = findAndroidHome();

if (!javaHome) {
  console.error('JDK 17 not found: set JDK17_HOME (or JAVA_HOME) to a JDK 17 install.');
  process.exit(1);
}

if (!androidHome) {
  console.error('Android SDK not found: set ANDROID_HOME.');
  process.exit(1);
}

if (!existsSync(expoCli)) {
  console.error('Expo CLI not found: run npm install.');
  process.exit(1);
}

// Windows names it "Path"; adding a second "PATH" key would leave the child with two.
const pathKey = Object.keys(process.env).find((key) => key.toUpperCase() === 'PATH') ?? 'PATH';

const expoProcess = spawn(
  process.execPath,
  [expoCli, 'run:android', '--app-id', DEV_APPLICATION_ID, ...process.argv.slice(2)],
  {
    cwd: projectRoot,
    stdio: 'inherit',
    env: {
      ...process.env,
      JAVA_HOME: javaHome,
      ANDROID_HOME: androidHome,
      [pathKey]: [path.join(javaHome, 'bin'), process.env[pathKey]].join(path.delimiter),
    },
  },
);

expoProcess.on('exit', (code, signal) => {
  process.exit(code ?? (signal ? 1 : 0));
});
