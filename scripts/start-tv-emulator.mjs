#!/usr/bin/env node
/**
 * Starts the Android TV emulator (unless it is already running) and waits until it has booted.
 *
 *   npm run emulator                  # AndroidTV_1080p, else the first AVD with "tv" in its name
 *   npm run emulator -- <avd-name>    # a specific AVD (`emulator -list-avds` lists them)
 *   npm run emulator -- --cold        # full boot instead of the quick-boot snapshot
 *
 * It also turns on the AVD's keyboard input (hw.keyboard=yes). avdmanager creates TV AVDs without
 * it, and then the computer's arrow keys and Enter never reach the emulator.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import path from 'node:path';

import { executableSuffix, findAndroidHome } from './toolchain.mjs';

const DEFAULT_AVD = 'AndroidTV_1080p';
const BOOT_TIMEOUT_MS = 240_000;
const POLL_INTERVAL_MS = 1_000;

/** Progress output on stdout (lint allows console only for warnings and errors). */
const log = (message) => {
  process.stdout.write(`${message}\n`);
};

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const sleep = (milliseconds) => {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
};

/** Runs a tool and returns its stdout, or '' when it fails. */
const readOutput = (executable, args) => {
  const result = spawnSync(executable, args, { encoding: 'utf8' });

  return result.status === 0 ? result.stdout : '';
};

const outputLines = (output) => {
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
};

const chooseAvd = (avdNames, requestedAvd) => {
  if (requestedAvd) {
    if (!avdNames.includes(requestedAvd)) {
      fail(`No AVD named "${requestedAvd}". Available: ${avdNames.join(', ') || 'none'}`);
    }

    return requestedAvd;
  }

  if (avdNames.includes(DEFAULT_AVD)) {
    return DEFAULT_AVD;
  }

  const tvAvd = avdNames.find((avdName) => /tv/i.test(avdName));

  if (!tvAvd) {
    fail(
      'No Android TV emulator found: create one as described in README.md ' +
        `("Run on the Android TV emulator"). Existing AVDs: ${avdNames.join(', ') || 'none'}`,
    );
  }

  return tvAvd;
};

const findAvdConfig = (avdName) => {
  const userHome = process.env.ANDROID_USER_HOME ?? path.join(homedir(), '.android');
  const avdHome = process.env.ANDROID_AVD_HOME ?? path.join(userHome, 'avd');
  // <name>.ini points at the AVD folder, which may live outside the AVD home.
  const pointerFile = path.join(avdHome, `${avdName}.ini`);
  const pointerContents = existsSync(pointerFile) ? readFileSync(pointerFile, 'utf8') : '';
  const pointedDirectory = pointerContents.match(/^path=(.+)$/m)?.[1]?.trim();
  const avdDirectory =
    pointedDirectory && existsSync(pointedDirectory)
      ? pointedDirectory
      : path.join(avdHome, `${avdName}.avd`);
  const configPath = path.join(avdDirectory, 'config.ini');

  return existsSync(configPath) ? configPath : undefined;
};

/** Sets hw.keyboard=yes; returns whether the file had to change. */
const ensureKeyboardInput = (configPath) => {
  const config = readFileSync(configPath, 'utf8');

  if (/^hw\.keyboard\s*=\s*yes\s*$/m.test(config)) {
    return false;
  }

  const keyboardSetting = /^hw\.keyboard\s*=.*$/m;
  const updatedConfig = keyboardSetting.test(config)
    ? config.replace(keyboardSetting, 'hw.keyboard=yes')
    : `${config.trimEnd()}\nhw.keyboard=yes\n`;

  writeFileSync(configPath, updatedConfig);

  return true;
};

/** The adb serial (emulator-5554, …) of the running emulator for this AVD, if any. */
const findRunningSerial = (adb, avdName) => {
  const serials = outputLines(readOutput(adb, ['devices']))
    .map((line) => line.split(/\s+/)[0] ?? '')
    .filter((serial) => serial.startsWith('emulator-'));

  return serials.find(
    (serial) => outputLines(readOutput(adb, ['-s', serial, 'emu', 'avd', 'name']))[0] === avdName,
  );
};

const isBooted = (adb, serial) => {
  return readOutput(adb, ['-s', serial, 'shell', 'getprop', 'sys.boot_completed']).trim() === '1';
};

const cliArguments = process.argv.slice(2);
const isColdBoot = cliArguments.includes('--cold');
const requestedAvd = cliArguments.find((argument) => !argument.startsWith('-'));
const androidHome = findAndroidHome();

if (!androidHome) {
  fail('Android SDK not found: set ANDROID_HOME.');
}

const emulator = path.join(androidHome, 'emulator', `emulator${executableSuffix}`);
const adb = path.join(androidHome, 'platform-tools', `adb${executableSuffix}`);

if (!existsSync(emulator)) {
  fail(`Android emulator not installed: run sdkmanager "emulator" (looked in ${emulator}).`);
}

const avdNames = outputLines(readOutput(emulator, ['-list-avds'])).filter((line) =>
  /^[\w.-]+$/.test(line),
);
const avdName = chooseAvd(avdNames, requestedAvd);
const configPath = findAvdConfig(avdName);
const turnedOnKeyboard = configPath ? ensureKeyboardInput(configPath) : false;
const runningSerial = findRunningSerial(adb, avdName);

if (runningSerial) {
  log(`${avdName} is already running (${runningSerial}).`);

  if (turnedOnKeyboard) {
    log('Keyboard input was just turned on: close the emulator window and run this again.');
  }

  process.exit(0);
}

if (turnedOnKeyboard) {
  log(`Turned on keyboard input for ${avdName} (hw.keyboard=yes).`);
}

// Detached with its output in a log file, so the emulator outlives this script and its terminal.
const logPath = path.join(tmpdir(), `emulator-${avdName}.log`);
const logFile = openSync(logPath, 'w');
const emulatorArguments = ['-avd', avdName, '-no-boot-anim'];

if (isColdBoot) {
  emulatorArguments.push('-no-snapshot-load');
}

const emulatorProcess = spawn(emulator, emulatorArguments, {
  detached: true,
  stdio: ['ignore', logFile, logFile],
});
let emulatorExitCode = null;

emulatorProcess.on('exit', (code) => {
  emulatorExitCode = code ?? -1;
});
emulatorProcess.unref();

log(`Starting ${avdName}${isColdBoot ? ' (cold boot)' : ''}…`);

const startedAt = Date.now();
let serial;

while (Date.now() - startedAt < BOOT_TIMEOUT_MS) {
  if (emulatorExitCode !== null) {
    fail(`The emulator exited with code ${emulatorExitCode}. Its output is in ${logPath}`);
  }

  serial ??= findRunningSerial(adb, avdName);

  if (serial && isBooted(adb, serial)) {
    const seconds = Math.round((Date.now() - startedAt) / 1000);

    log(`${avdName} is ready (${serial}) after ${seconds} s.`);
    log(
      'Click its window, then: arrow keys = D-pad, Enter = OK, Ctrl+Backspace = Back, Ctrl+M = dev menu.',
    );
    process.exit(0);
  }

  await sleep(POLL_INTERVAL_MS);
}

fail(`${avdName} did not finish booting in ${BOOT_TIMEOUT_MS / 1000} s. Its output: ${logPath}`);
