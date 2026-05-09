module.exports = {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/config/db.js',
    '!src/config/twilio.js',
    '!src/config/cronJobs.js'
  ],
  testMatch: ['**/__tests__/**/*.test.js', '**/*.test.js'],
  testTimeout: 60000,
  verbose: true,
  setupFilesAfterEnv: ['./jest.setup.js'],
  globalSetup: './jest.globalSetup.js',
  globalTeardown: './jest.globalTeardown.js',
};
