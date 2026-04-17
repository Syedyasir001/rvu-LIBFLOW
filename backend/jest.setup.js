const mongoose = require('mongoose');

process.env.ACCESS_TOKEN_SECRET = 'test_access_secret_for_jest_12345678901234567890';
process.env.REFRESH_TOKEN_SECRET = 'test_refresh_secret_for_jest_12345678901234567890';

beforeAll(async () => {
  const mongoServer = await global.__MONGOINSTANCE__;
  await mongoose.connect(mongoServer.getUri(), {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });
});

afterAll(async () => {
  await mongoose.disconnect();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});