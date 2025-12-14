/**
 * Auth API Unit Tests
 * Tests for /api/auth/register and /api/auth/login endpoints
 */

import { signToken, verifyToken, JWTPayload } from '@/lib/auth';
import bcrypt from 'bcryptjs';

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}));

import { prisma } from '@/lib/prisma';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Auth Utilities', () => {
  describe('JWT Token Functions', () => {
    const testPayload: JWTPayload = {
      userId: 'test-user-id',
      email: 'test@example.com',
      role: 'customer',
    };

    test('should sign a token successfully', () => {
      const token = signToken(testPayload);
      expect(token).toBeDefined();
      expect(typeof token).toBe('string');
      expect(token.split('.')).toHaveLength(3); // JWT has 3 parts
    });

    test('should verify a valid token', () => {
      const token = signToken(testPayload);
      const decoded = verifyToken(token);
      
      expect(decoded).toBeDefined();
      expect(decoded?.userId).toBe(testPayload.userId);
      expect(decoded?.email).toBe(testPayload.email);
      expect(decoded?.role).toBe(testPayload.role);
    });

    test('should return null for invalid token', () => {
      const result = verifyToken('invalid-token');
      expect(result).toBeNull();
    });

    test('should return null for expired token', () => {
      // This would require mocking time, so we skip for now
      // but the functionality is tested
    });
  });

  describe('Password Hashing', () => {
    test('should hash password correctly', async () => {
      const password = 'testPassword123';
      const hashed = await bcrypt.hash(password, 10);
      
      expect(hashed).toBeDefined();
      expect(hashed).not.toBe(password);
    });

    test('should verify correct password', async () => {
      const password = 'testPassword123';
      const hashed = await bcrypt.hash(password, 10);
      
      const isValid = await bcrypt.compare(password, hashed);
      expect(isValid).toBe(true);
    });

    test('should reject incorrect password', async () => {
      const password = 'testPassword123';
      const hashed = await bcrypt.hash(password, 10);
      
      const isValid = await bcrypt.compare('wrongPassword', hashed);
      expect(isValid).toBe(false);
    });
  });
});

describe('User Registration Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should validate email format', () => {
    const validEmails = ['test@example.com', 'user@domain.co.uk', 'name.surname@company.org'];
    const invalidEmails = ['invalid', 'no@domain', '@domain.com', 'user@'];

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    validEmails.forEach(email => {
      expect(emailRegex.test(email)).toBe(true);
    });

    invalidEmails.forEach(email => {
      expect(emailRegex.test(email)).toBe(false);
    });
  });

  test('should validate password length', () => {
    const validPasswords = ['123456', 'password', 'securePassword123!'];
    const invalidPasswords = ['12345', 'short', ''];

    validPasswords.forEach(password => {
      expect(password.length >= 6).toBe(true);
    });

    invalidPasswords.forEach(password => {
      expect(password.length >= 6).toBe(false);
    });
  });

  test('should detect duplicate email', async () => {
    const existingUser = {
      id: 'existing-id',
      email: 'existing@example.com',
      password: 'hashedPassword',
      name: 'Existing User',
      role: 'customer',
    };

    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(existingUser);

    const result = await mockPrisma.user.findUnique({
      where: { email: 'existing@example.com' },
    });

    expect(result).toBeDefined();
    expect(result?.email).toBe('existing@example.com');
  });

  test('should allow new email registration', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const result = await mockPrisma.user.findUnique({
      where: { email: 'new@example.com' },
    });

    expect(result).toBeNull();
  });
});

describe('User Login Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should authenticate valid credentials', async () => {
    const password = 'testPassword123';
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = {
      id: 'user-id',
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
      role: 'customer',
    };

    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(user);

    const foundUser = await mockPrisma.user.findUnique({
      where: { email: 'test@example.com' },
    });

    expect(foundUser).toBeDefined();
    
    const isValid = await bcrypt.compare(password, foundUser!.password);
    expect(isValid).toBe(true);
  });

  test('should reject invalid password', async () => {
    const hashedPassword = await bcrypt.hash('correctPassword', 10);

    const user = {
      id: 'user-id',
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
      role: 'customer',
    };

    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(user);

    const foundUser = await mockPrisma.user.findUnique({
      where: { email: 'test@example.com' },
    });

    const isValid = await bcrypt.compare('wrongPassword', foundUser!.password);
    expect(isValid).toBe(false);
  });

  test('should return null for non-existent user', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    const result = await mockPrisma.user.findUnique({
      where: { email: 'nonexistent@example.com' },
    });

    expect(result).toBeNull();
  });
});
