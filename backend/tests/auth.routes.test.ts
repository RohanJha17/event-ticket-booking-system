import request from 'supertest';
import { createApp } from '../src/app';
import { UserModel } from '../src/models/User';
import { signToken } from '../src/utils/jwt';
import bcrypt from 'bcryptjs';

jest.mock('../src/models/User');

describe('Auth API Routes', () => {
  const app = createApp();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('returns 201 and JWT token for valid registration', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue(null);
      (UserModel.create as jest.Mock).mockResolvedValue({
        _id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        passwordHash: 'hashed',
        role: 'user',
        createdAt: new Date(),
      });

      const res = await request(app).post('/api/auth/register').send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(201);
      expect(res.body.user).toEqual({
        id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user',
      });
      expect(typeof res.body.token).toBe('string');
    });

    it('returns 400 when required fields are missing', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'john@example.com',
      });

      expect(res.status).toBe(400);
      expect(res.body.status).toBe('error');
    });
  });

  describe('POST /api/auth/login', () => {
    it('returns 200 and JWT token for valid credentials', async () => {
      const passwordHash = await bcrypt.hash('password123', 10);
      (UserModel.findOne as jest.Mock).mockResolvedValue({
        _id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        passwordHash,
        role: 'user',
        createdAt: new Date(),
      });

      const res = await request(app).post('/api/auth/login').send({
        email: 'john@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('john@example.com');
      expect(typeof res.body.token).toBe('string');
    });

    it('returns 401 for invalid credentials', async () => {
      (UserModel.findOne as jest.Mock).mockResolvedValue(null);

      const res = await request(app).post('/api/auth/login').send({
        email: 'wrong@example.com',
        password: 'password123',
      });

      expect(res.status).toBe(401);
      expect(res.body.status).toBe('error');
    });
  });

  describe('PUT /api/auth/password', () => {
    it('updates password for authenticated user and returns 200', async () => {
      const passwordHash = await bcrypt.hash('oldpass123', 10);
      const token = signToken({
        userId: 'user-1',
        email: 'john@example.com',
        role: 'admin',
      });
      (UserModel.findById as jest.Mock).mockResolvedValue({
        _id: 'user-1',
        name: 'John Doe',
        email: 'john@example.com',
        passwordHash,
        role: 'admin',
        createdAt: new Date(),
      });
      (UserModel.findByIdAndUpdate as jest.Mock).mockResolvedValue({});

      const res = await request(app)
        .put('/api/auth/password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'oldpass123',
          newPassword: 'newpass456',
        });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Password updated successfully');
    });
  });
});
