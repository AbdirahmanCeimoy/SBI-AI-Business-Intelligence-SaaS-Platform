module.exports = {
  testEnvironment: 'node',
  setupFilesAfterFramework: ['./tests/setup.js'],
  testMatch: ['**/tests/**/*.test.js'],
  verbose: true,
  forceExit: true,
  clearMocks: true,
  collectCoverageFrom: ['src/**/*.js'],
  coverageThreshold: { global: { lines: 70 } },
};
