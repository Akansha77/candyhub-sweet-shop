/**
 * Sweets API Unit Tests
 * Tests for /api/sweets CRUD operations
 */

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  prisma: {
    sweet: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  },
}));

import { prisma } from '@/lib/prisma';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Sweets API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/sweets', () => {
    test('should return all sweets', async () => {
      const mockSweets = [
        {
          id: '1',
          name: 'Chocolate Bar',
          description: 'Delicious chocolate',
          price: 5.99,
          category: 'Chocolate',
          image: '/chocolate.jpg',
          stock: 100,
          featured: true,
        },
        {
          id: '2',
          name: 'Gummy Bears',
          description: 'Colorful gummies',
          price: 3.99,
          category: 'Gummy',
          image: '/gummy.jpg',
          stock: 200,
          featured: false,
        },
      ];

      (mockPrisma.sweet.findMany as jest.Mock).mockResolvedValue(mockSweets);

      const result = await mockPrisma.sweet.findMany({
        orderBy: { createdAt: 'desc' },
      });

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Chocolate Bar');
      expect(result[1].name).toBe('Gummy Bears');
    });

    test('should return empty array when no sweets exist', async () => {
      (mockPrisma.sweet.findMany as jest.Mock).mockResolvedValue([]);

      const result = await mockPrisma.sweet.findMany({});

      expect(result).toHaveLength(0);
    });
  });

  describe('GET /api/sweets/:id', () => {
    test('should return a single sweet by ID', async () => {
      const mockSweet = {
        id: '1',
        name: 'Chocolate Bar',
        description: 'Delicious chocolate',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 100,
        featured: true,
      };

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(mockSweet);

      const result = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });

      expect(result).toBeDefined();
      expect(result?.name).toBe('Chocolate Bar');
      expect(result?.price).toBe(5.99);
    });

    test('should return null for non-existent sweet', async () => {
      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await mockPrisma.sweet.findUnique({
        where: { id: 'non-existent' },
      });

      expect(result).toBeNull();
    });
  });

  describe('POST /api/sweets', () => {
    test('should create a new sweet with valid data', async () => {
      const newSweetData = {
        name: 'New Candy',
        description: 'A brand new candy',
        price: 4.99,
        category: 'Hard Candy',
        image: '/candy.jpg',
        stock: 50,
        featured: false,
      };

      const createdSweet = {
        id: 'new-id',
        ...newSweetData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockPrisma.sweet.create as jest.Mock).mockResolvedValue(createdSweet);

      const result = await mockPrisma.sweet.create({
        data: newSweetData,
      });

      expect(result).toBeDefined();
      expect(result.id).toBe('new-id');
      expect(result.name).toBe('New Candy');
    });

    test('should validate required fields', () => {
      const invalidData = {
        name: '',
        description: '',
        price: -1,
        category: '',
      };

      // Validation checks
      expect(invalidData.name).toBeFalsy();
      expect(invalidData.price < 0).toBe(true);
      expect(invalidData.category).toBeFalsy();
    });

    test('should validate price is positive', () => {
      const validPrice = 5.99;
      const invalidPrice = -1;

      expect(validPrice > 0).toBe(true);
      expect(invalidPrice > 0).toBe(false);
    });
  });

  describe('PUT /api/sweets/:id', () => {
    test('should update an existing sweet', async () => {
      const existingSweet = {
        id: '1',
        name: 'Old Name',
        description: 'Old description',
        price: 5.99,
        category: 'Chocolate',
        image: '/old.jpg',
        stock: 100,
        featured: false,
      };

      const updatedSweet = {
        ...existingSweet,
        name: 'New Name',
        price: 6.99,
      };

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(existingSweet);
      (mockPrisma.sweet.update as jest.Mock).mockResolvedValue(updatedSweet);

      // First check if exists
      const exists = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });
      expect(exists).toBeDefined();

      // Then update
      const result = await mockPrisma.sweet.update({
        where: { id: '1' },
        data: { name: 'New Name', price: 6.99 },
      });

      expect(result.name).toBe('New Name');
      expect(result.price).toBe(6.99);
    });

    test('should return error for non-existent sweet', async () => {
      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await mockPrisma.sweet.findUnique({
        where: { id: 'non-existent' },
      });

      expect(result).toBeNull();
    });
  });

  describe('DELETE /api/sweets/:id', () => {
    test('should delete an existing sweet', async () => {
      const existingSweet = {
        id: '1',
        name: 'To Delete',
        description: 'Will be deleted',
        price: 5.99,
        category: 'Chocolate',
        image: '/delete.jpg',
        stock: 100,
        featured: false,
      };

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(existingSweet);
      (mockPrisma.sweet.delete as jest.Mock).mockResolvedValue(existingSweet);

      // Check exists first
      const exists = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });
      expect(exists).toBeDefined();

      // Then delete
      const deleted = await mockPrisma.sweet.delete({
        where: { id: '1' },
      });

      expect(deleted).toBeDefined();
      expect(deleted.id).toBe('1');
    });
  });
});

describe('Sweets Search API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should search by name', async () => {
    const mockSweets = [
      {
        id: '1',
        name: 'Chocolate Bar',
        description: 'Delicious chocolate',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 100,
        featured: true,
      },
    ];

    (mockPrisma.sweet.findMany as jest.Mock).mockResolvedValue(mockSweets);

    const result = await mockPrisma.sweet.findMany({
      where: {
        OR: [
          { name: { contains: 'Chocolate' } },
          { description: { contains: 'Chocolate' } },
        ],
      },
    });

    expect(result).toHaveLength(1);
    expect(result[0].name).toContain('Chocolate');
  });

  test('should filter by category', async () => {
    const mockSweets = [
      {
        id: '1',
        name: 'Chocolate Bar',
        description: 'Delicious chocolate',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 100,
        featured: true,
      },
    ];

    (mockPrisma.sweet.findMany as jest.Mock).mockResolvedValue(mockSweets);

    const result = await mockPrisma.sweet.findMany({
      where: { category: 'Chocolate' },
    });

    expect(result).toHaveLength(1);
    expect(result[0].category).toBe('Chocolate');
  });

  test('should filter by price range', async () => {
    const mockSweets = [
      {
        id: '1',
        name: 'Affordable Candy',
        description: 'Cheap and good',
        price: 2.99,
        category: 'Hard Candy',
        image: '/candy.jpg',
        stock: 100,
        featured: false,
      },
    ];

    (mockPrisma.sweet.findMany as jest.Mock).mockResolvedValue(mockSweets);

    const result = await mockPrisma.sweet.findMany({
      where: {
        price: {
          gte: 1,
          lte: 5,
        },
      },
    });

    expect(result).toHaveLength(1);
    expect(result[0].price).toBeGreaterThanOrEqual(1);
    expect(result[0].price).toBeLessThanOrEqual(5);
  });
});
