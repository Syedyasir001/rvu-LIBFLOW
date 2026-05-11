jest.mock('../../src/models/Staff', () => ({
  syncIndexes: jest.fn().mockResolvedValue([]),
}));

jest.mock('../../src/models/Student', () => ({
  syncIndexes: jest.fn().mockResolvedValue([]),
}));

const Staff = require('../../src/models/Staff');
const Student = require('../../src/models/Student');
const { syncAuthIndexes } = require('../../src/utils/authIndexMaintenance');

describe('auth index maintenance', () => {
  it('syncs staff and student indexes on startup', async () => {
    await syncAuthIndexes();

    expect(Staff.syncIndexes).toHaveBeenCalledTimes(1);
    expect(Student.syncIndexes).toHaveBeenCalledTimes(1);
  });
});
