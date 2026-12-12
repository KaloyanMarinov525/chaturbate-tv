const expoPreset = require('jest-expo/android/jest-preset');

// ESM-only packages that Jest has to transform, on top of the ones jest-expo already lists.
const ESM_PACKAGES = ['@t3-oss/env-core', 'immer', 'react-redux'];

// src/config/env.ts requires a site origin as soon as it is imported. Tests never send requests
// (they inject their transport), and none may depend on the developer's .env or shell.
process.env.EXPO_PUBLIC_SITE_ORIGIN = 'http://localhost:8090';

/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo/android',
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern) =>
    pattern.replace('/node_modules/(?!(', `/node_modules/(?!(${ESM_PACKAGES.join('|')}|`),
  ),
  // `@/x` is src/x (tsconfig `paths`; Metro reads those itself, Jest needs the mapping).
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // Tests sit next to the file they test: src/utils/format.ts + src/utils/format.test.ts.
  testMatch: ['<rootDir>/src/**/*.test.ts', '<rootDir>/src/**/*.test.tsx'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
  clearMocks: true,
  // `npm run coverage`: every source file counts, untested ones at 0%, not only those a test
  // imports. Tests, fixtures, type-only files and folder barrels are not code to cover.
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/*.fixtures.ts',
    '!src/**/*.types.ts',
    '!src/**/index.ts',
    '!src/**/*.d.ts',
  ],
  // A summary in the terminal; the per-file report is coverage/index.html (`npm run coverage:open`).
  coverageReporters: ['text-summary', 'html'],
};
