const { startMongoMemoryServer } = require('./src/test-support/mongoMemory');

module.exports = async () => {
  await startMongoMemoryServer();
};
