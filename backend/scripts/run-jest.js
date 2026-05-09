'use strict';

const { spawnSync } = require('child_process');
const path = require('path');

const args = process.argv.slice(2);
const useMongoMemoryServer = args.includes('--db');
const forwardedArgs = args.filter((arg) => arg !== '--db');
const env = { ...process.env };

if (useMongoMemoryServer) {
  env.JEST_USE_MONGO_MEMORY_SERVER = '1';
}

const jestBin = path.join(__dirname, '..', 'node_modules', 'jest', 'bin', 'jest.js');
const result = spawnSync(process.execPath, [jestBin, ...forwardedArgs], {
  stdio: 'inherit',
  env,
  cwd: path.resolve(__dirname, '..'),
});

process.exit(result.status ?? 1);
