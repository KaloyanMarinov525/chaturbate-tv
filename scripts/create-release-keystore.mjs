#!/usr/bin/env node
/**
 * Creates the release signing key in credentials/ (gitignored), once.
 *
 *   npm run keystore
 *
 * Android only installs an update over an existing app when both are signed with the same key, so
 * back up credentials/ somewhere safe: losing it means uninstalling the app (and its favourites)
 * before the next install. The script refuses to overwrite an existing key.
 */
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** Progress output on stdout (lint allows console only for warnings and errors). */
function log(message) {
  process.stdout.write(`${message}\n`);
}

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const credentialsDirectory = path.join(projectRoot, 'credentials');
const keystoreFileName = 'release.keystore';
const keystorePath = path.join(credentialsDirectory, keystoreFileName);
const propertiesPath = path.join(credentialsDirectory, 'keystore.properties');
const keyAlias = 'chaturbate-tv';
const validityDays = 10000;

function findKeytool() {
  const executableName = process.platform === 'win32' ? 'keytool.exe' : 'keytool';
  const candidateHomes = [
    process.env.JDK17_HOME,
    path.join(homedir(), '.jdks', 'jdk-17'),
    process.env.JAVA_HOME,
  ].filter(Boolean);

  for (const javaHome of candidateHomes) {
    const candidate = path.join(javaHome, 'bin', executableName);

    if (existsSync(candidate)) {
      return candidate;
    }
  }

  // Fall back to PATH.
  return executableName;
}

if (existsSync(keystorePath) || existsSync(propertiesPath)) {
  console.error(
    `A release key already exists in ${credentialsDirectory}.\n` +
      'Refusing to overwrite it: apps signed with the old key could no longer be updated.',
  );
  process.exit(1);
}

mkdirSync(credentialsDirectory, { recursive: true });

// PKCS12 keystores use one password for the store and the key.
const password = randomBytes(24).toString('base64url');

const keytoolResult = spawnSync(
  findKeytool(),
  [
    '-genkeypair',
    '-noprompt',
    '-storetype',
    'PKCS12',
    '-keystore',
    keystorePath,
    '-alias',
    keyAlias,
    '-keyalg',
    'RSA',
    '-keysize',
    '4096',
    '-validity',
    String(validityDays),
    '-dname',
    'CN=Chaturbate TV (personal build)',
    '-storepass',
    password,
    '-keypass',
    password,
  ],
  { stdio: ['ignore', 'inherit', 'inherit'] },
);

if (keytoolResult.status !== 0) {
  console.error('keytool failed; is JDK 17 installed (set JDK17_HOME or JAVA_HOME)?');
  process.exit(keytoolResult.status ?? 1);
}

writeFileSync(
  propertiesPath,
  [
    '# Read by plugins/withAndroidReleaseConfig.js at Gradle time. Never commit this folder.',
    `storeFile=${keystoreFileName}`,
    `storePassword=${password}`,
    `keyAlias=${keyAlias}`,
    `keyPassword=${password}`,
    '',
  ].join('\n'),
  { mode: 0o600 },
);

log(`Release key created in ${credentialsDirectory}. Back up that folder.`);
