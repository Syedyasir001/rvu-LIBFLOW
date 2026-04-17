const jwt = require('jsonwebtoken');
const app = require('../../src/app');

const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET;

describe('Auth Middleware', () => {
  describe('Protected routes - no token', () => {
    it('should reject access to /api/student without token', async () => {
      const request = require('supertest');
      const response = await request(app).get('/api/student');
      expect(response.status).toBe(401);
    });

    it('should reject access to /api/staff without token', async () => {
      const request = require('supertest');
      const response = await request(app).get('/api/staff');
      expect(response.status).toBe(401);
    });

    it('should reject access to /api/books without token', async () => {
      const request = require('supertest');
      const response = await request(app).get('/api/books');
      expect(response.status).toBe(401);
    });
  });

  describe('Protected routes - invalid token', () => {
    it('should reject with invalid token format', async () => {
      const request = require('supertest');
      const response = await request(app)
        .get('/api/student')
        .set('Authorization', 'Bearer invalid');
      expect(response.status).toBe(401);
    });

    it('should reject with malformed authorization header', async () => {
      const request = require('supertest');
      const response = await request(app)
        .get('/api/student')
        .set('Authorization', 'NotBearer token');
      expect(response.status).toBe(401);
    });
  });

  describe('JWT token validation', () => {
    it('should reject token with invalid signature', async () => {
      const request = require('supertest');
      const invalidToken = jwt.sign(
        { id: '123', role: 'student', email: 'test@rvu.edu.in' },
        'wrong_secret',
        { expiresIn: '1h' }
      );
      const response = await request(app)
        .get('/api/student')
        .set('Authorization', `Bearer ${invalidToken}`);
      expect(response.status).toBe(401);
    });
  });
});