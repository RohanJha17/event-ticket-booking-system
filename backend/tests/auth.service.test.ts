import { AuthService } from '../src/services/AuthService';
import { IUserRepository, UserRecord } from '../src/repositories/IUserRepository';
import { AppError } from '../src/utils/AppError';
import bcrypt from 'bcryptjs';

describe('AuthService (Unit)', () => {
  let mockUserRepo: jest.Mocked<IUserRepository>;
  let authService: AuthService;

  beforeEach(() => {
    mockUserRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      updatePassword: jest.fn(),
    };
    authService = new AuthService(mockUserRepo);
  });

  describe('register', () => {
    it('registers a new user with hashed password and returns user + JWT token', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);
      mockUserRepo.create.mockImplementation(async (data) => ({
        id: 'user-123',
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        role: data.role ?? 'user',
        createdAt: new Date(),
      }));

      const result = await authService.register({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
      });

      expect(mockUserRepo.findByEmail).toHaveBeenCalledWith('alice@example.com');
      expect(mockUserRepo.create).toHaveBeenCalledTimes(1);

      const createdArg = mockUserRepo.create.mock.calls[0][0];
      expect(createdArg.passwordHash).not.toBe('password123');
      expect(await bcrypt.compare('password123', createdArg.passwordHash)).toBe(true);

      expect(result.user).toEqual({
        id: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(typeof result.token).toBe('string');
      expect(result.token.length).toBeGreaterThan(10);
    });

    it('throws 409 AppError if email is already registered', async () => {
      const existing: UserRecord = {
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash: 'hashed',
        role: 'user',
        createdAt: new Date(),
      };
      mockUserRepo.findByEmail.mockResolvedValue(existing);

      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'password123',
        })
      ).rejects.toThrow(AppError);

      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'password123',
        })
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it('throws 400 AppError if password is shorter than 6 characters', async () => {
      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: '123',
        })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });

  describe('login', () => {
    it('logs in a valid user and returns user + JWT token', async () => {
      const passwordHash = await bcrypt.hash('secret123', 10);
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash,
        role: 'user',
        createdAt: new Date(),
      });

      const result = await authService.login({
        email: 'alice@example.com',
        password: 'secret123',
      });

      expect(result.user).toEqual({
        id: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(typeof result.token).toBe('string');
    });

    it('throws 401 AppError if user is not found', async () => {
      mockUserRepo.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'missing@example.com',
          password: 'secret123',
        })
      ).rejects.toMatchObject({ statusCode: 401 });
    });

    it('throws 401 AppError if password is incorrect', async () => {
      const passwordHash = await bcrypt.hash('secret123', 10);
      mockUserRepo.findByEmail.mockResolvedValue({
        id: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash,
        role: 'user',
        createdAt: new Date(),
      });

      await expect(
        authService.login({
          email: 'alice@example.com',
          password: 'wrongpassword',
        })
      ).rejects.toMatchObject({ statusCode: 401 });
    });
  });

  describe('changePassword', () => {
    it('updates password when currentPassword is valid', async () => {
      const passwordHash = await bcrypt.hash('oldpass123', 10);
      mockUserRepo.findById.mockResolvedValue({
        id: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash,
        role: 'admin',
        createdAt: new Date(),
      });

      await authService.changePassword('user-123', 'oldpass123', 'newpass456');

      expect(mockUserRepo.updatePassword).toHaveBeenCalledTimes(1);
      const updatedHash = mockUserRepo.updatePassword.mock.calls[0][1];
      expect(await bcrypt.compare('newpass456', updatedHash)).toBe(true);
    });

    it('throws 401 if currentPassword is incorrect', async () => {
      const passwordHash = await bcrypt.hash('oldpass123', 10);
      mockUserRepo.findById.mockResolvedValue({
        id: 'user-123',
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash,
        role: 'admin',
        createdAt: new Date(),
      });

      await expect(
        authService.changePassword('user-123', 'wrongpass', 'newpass456')
      ).rejects.toMatchObject({ statusCode: 401 });
    });
  });
});
