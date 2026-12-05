const expoPreset = require('jest-expo/android/jest-preset');

// ESM-only packages that Jest has to transform, on top of the ones jest-expo already lists.
const ESM_PACKAGES = ['@t3-oss/env-core'];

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
  // Tests sit next to the file they test: src/shared/format.ts + src/shared/format.test.ts.
  testMatch: ['<rootDir>/src/**/*.test.ts', '<rootDir>/src/**/*.test.tsx'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
  clearMocks: true,
};
