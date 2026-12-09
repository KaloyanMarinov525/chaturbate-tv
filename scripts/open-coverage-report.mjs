#!/usr/bin/env node
/**
 * Opens the HTML coverage report that `npm run coverage` writes, in the default browser.
 *
 *   npm run coverage:open
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const REPORT_PATH = path.resolve(import.meta.dirname, '..', 'coverage', 'index.html');

/** The platform's "open with the default app" command for a file. */
const openCommand = (filePath) => {
  if (process.platform === 'win32') {
    // `start` is built into cmd; its first quoted argument is the window title, hence the "".
    return { executable: 'cmd', args: ['/c', 'start', '""', `"${filePath}"`] };
  }

  if (process.platform === 'darwin') {
    return { executable: 'open', args: [filePath] };
  }

  return { executable: 'xdg-open', args: [filePath] };
};

if (!existsSync(REPORT_PATH)) {
  console.error('No coverage report yet. Run `npm run coverage` first.');
  process.exit(1);
}

const { executable, args } = openCommand(REPORT_PATH);
const child = spawn(executable, args, {
  detached: true,
  stdio: 'ignore',
  windowsVerbatimArguments: true,
});

child.on('error', (error) => {
  console.error(`Could not open ${REPORT_PATH}: ${error.message}`);
  process.exit(1);
});

child.unref();
