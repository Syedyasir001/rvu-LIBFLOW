const bcrypt = require('bcrypt');

jest.mock('../../src/config/twilio', () => ({
  sendOtp: jest.fn().mockResolvedValue({ status: 'sent' }),
  verifyOtp: jest.fn().mockResolvedValue({ status: 'approved' })
}));

jest.mock('../../src/utils/jwt', () => ({
  generateTokens: jest.fn().mockReturnValue({
    accessToken: 'mockAccessToken',
    refreshToken: 'mockRefreshToken'
  }),
  verifyRefreshToken: jest.fn().mockReturnValue({ id: '123', role: 'student', email: 'test@rvu.edu.in' })
}));

jest.mock('../../src/models/RefreshToken', () => ({
  findOne: jest.fn().mockResolvedValue(null),
  deleteOne: jest.fn().mockResolvedValue({}),
  deleteMany: jest.fn().mockResolvedValue({}),
  create: jest.fn().mockResolvedValue({})
}));

const request = require('supertest');
const app = require('../../src/app');
const Student = require('../../src/models/Student');

describe('Auth Controller', () => {
  describe('POST /api/auth/register/student', () => {
    it('should reject invalid email domain', async () => {
      const response = await request(app)
        .post('/api/auth/register/student')
        .send({
          name: 'John Doe',
          email: 'john@gmail.com',
          password: 'Password123',
          phone: '+919999999999',
          usn: 'RV23CS001',
          branch: 'CS',
          semester: '1',
          section: 'A'
        });

      expect(response.status).toBe(422);
      expect(response.body.message).toContain('rvu.edu.in');
    });

    it('should reject invalid password format', async () => {
      const response = await request(app)
        .post('/api/auth/register/student')
        .send({
          name: 'John Doe',
          email: 'john@rvu.edu.in',
          password: 'weak',
          phone: '+919999999999',
          usn: '1RUA24BCA0091',
          branch: 'CS',
          semester: '1',
          section: 'A'
        });

      expect(response.status).toBe(422);
      expect(response.body.message).toContain('Password');
    });

    it('should reject invalid USN format', async () => {
      const response = await request(app)
        .post('/api/auth/register/student')
        .send({
          name: 'John Doe',
          email: 'john@rvu.edu.in',
          password: 'Password123',
          phone: '+919999999999',
          usn: 'INVALID',
          branch: 'CS',
          semester: '1',
          section: 'A'
        });

      expect(response.status).toBe(422);
      expect(response.body.message).toContain('USN');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should reject non-rvu email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@gmail.com',
          password: 'Password123'
        });

      expect(response.status).toBe(422);
    });
  });

  describe('POST /api/auth/refresh-token', () => {
    it('should return 401 for invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh-token')
        .send({
          refreshToken: 'invalid_token'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should require refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh-token')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Refresh token is required');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/auth/logout')
        .send({ refreshToken: 'test' });

      expect(response.status).toBe(401);
    });
  });
});
