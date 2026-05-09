'use strict';

const { MongoMemoryServer } = require('mongodb-memory-server');

const ENV_FLAG = 'JEST_USE_MONGO_MEMORY_SERVER';

function shouldUseMongoMemoryServer() {
  const value = process.env[ENV_FLAG];
  return value === '1' || value === 'true';
}

async function startMongoMemoryServer() {
  if (!shouldUseMongoMemoryServer()) {
    return null;
  }

  const mongoServer = await MongoMemoryServer.create();
  global.__MONGOINSTANCE__ = mongoServer;
  process.env.MONGODB_URI = mongoServer.getUri();
  return mongoServer;
}

async function stopMongoMemoryServer() {
  if (global.__MONGOINSTANCE__) {
    await global.__MONGOINSTANCE__.stop();
    delete global.__MONGOINSTANCE__;
  }
}

module.exports = {
  ENV_FLAG,
  shouldUseMongoMemoryServer,
  startMongoMemoryServer,
  stopMongoMemoryServer,
};
