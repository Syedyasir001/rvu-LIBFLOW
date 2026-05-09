const { stopMongoMemoryServer } = require('./src/test-support/mongoMemory');

module.exports = async () => {
  await stopMongoMemoryServer();
};
