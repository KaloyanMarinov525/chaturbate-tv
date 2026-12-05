/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo/android',
  // Tests sit next to the file they test: src/shared/format.ts + src/shared/format.test.ts.
  testMatch: ['<rootDir>/src/**/*.test.ts', '<rootDir>/src/**/*.test.tsx'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/'],
  clearMocks: true,
};
