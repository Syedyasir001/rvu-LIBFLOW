const { MongoMemoryServer } = require('mongodb-memory-server');

module.exports = async () => {
  const mongoServer = await MongoMemoryServer.create();
  global.__MONGOINSTANCE__ = mongoServer;
  process.env.MONGODB_URI = mongoServer.getUri();
};
