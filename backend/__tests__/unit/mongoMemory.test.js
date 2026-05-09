const mockCreate = jest.fn();
const mockStop = jest.fn();

jest.mock('mongodb-memory-server', () => ({
  MongoMemoryServer: {
    create: mockCreate,
  },
}));

describe('mongoMemory test helpers', () => {
  const modulePath = '../../src/test-support/mongoMemory';

  beforeEach(() => {
    jest.resetModules();
    mockCreate.mockReset();
    mockStop.mockReset();
    delete global.__MONGOINSTANCE__;
    delete process.env.JEST_USE_MONGO_MEMORY_SERVER;
    delete process.env.MONGODB_URI;
  });

  it('does not start mongo memory server unless explicitly enabled', async () => {
    const { startMongoMemoryServer } = require(modulePath);

    const result = await startMongoMemoryServer();

    expect(result).toBeNull();
    expect(mockCreate).not.toHaveBeenCalled();
    expect(process.env.MONGODB_URI).toBeUndefined();
  });

  it('starts mongo memory server when the opt-in flag is enabled', async () => {
    process.env.JEST_USE_MONGO_MEMORY_SERVER = '1';
    mockCreate.mockResolvedValue({
      getUri: () => 'mongodb://127.0.0.1:27017/test-db',
      stop: mockStop,
    });

    const { startMongoMemoryServer, stopMongoMemoryServer } = require(modulePath);

    const server = await startMongoMemoryServer();
    await stopMongoMemoryServer();

    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(server.getUri()).toBe('mongodb://127.0.0.1:27017/test-db');
    expect(process.env.MONGODB_URI).toBe('mongodb://127.0.0.1:27017/test-db');
    expect(mockStop).toHaveBeenCalledTimes(1);
  });
});
