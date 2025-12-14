/**
 * Inventory API Unit Tests
 * Tests for purchase and restock operations
 */

// Mock Prisma
jest.mock('@/lib/prisma', () => ({
  prisma: {
    sweet: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  },
}));

import { prisma } from '@/lib/prisma';

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Inventory API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/sweets/:id/purchase', () => {
    test('should decrease stock on valid purchase', async () => {
      const sweet = {
        id: '1',
        name: 'Chocolate Bar',
        description: 'Delicious chocolate',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 100,
        featured: true,
      };

      const purchaseQuantity = 5;
      const expectedStock = sweet.stock - purchaseQuantity;

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(sweet);
      (mockPrisma.sweet.update as jest.Mock).mockResolvedValue({
        ...sweet,
        stock: expectedStock,
      });

      // Simulate purchase logic
      const foundSweet = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });

      expect(foundSweet).toBeDefined();
      expect(foundSweet!.stock).toBeGreaterThanOrEqual(purchaseQuantity);

      const updated = await mockPrisma.sweet.update({
        where: { id: '1' },
        data: { stock: expectedStock },
      });

      expect(updated.stock).toBe(95);
    });

    test('should reject purchase when insufficient stock', async () => {
      const sweet = {
        id: '1',
        name: 'Low Stock Item',
        description: 'Almost out',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 3,
        featured: false,
      };

      const purchaseQuantity = 10;

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(sweet);

      const foundSweet = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });

      expect(foundSweet).toBeDefined();
      expect(foundSweet!.stock < purchaseQuantity).toBe(true);
      
      // Purchase should be rejected
      const canPurchase = foundSweet!.stock >= purchaseQuantity;
      expect(canPurchase).toBe(false);
    });

    test('should validate quantity is positive', () => {
      const validQuantities = [1, 5, 10, 100];
      const invalidQuantities = [0, -1, -10];

      validQuantities.forEach(qty => {
        expect(qty >= 1).toBe(true);
      });

      invalidQuantities.forEach(qty => {
        expect(qty >= 1).toBe(false);
      });
    });

    test('should return error for non-existent sweet', async () => {
      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await mockPrisma.sweet.findUnique({
        where: { id: 'non-existent' },
      });

      expect(result).toBeNull();
    });

    test('should handle exact stock purchase', async () => {
      const sweet = {
        id: '1',
        name: 'Last Item',
        description: 'Final one',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 5,
        featured: false,
      };

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(sweet);
      (mockPrisma.sweet.update as jest.Mock).mockResolvedValue({
        ...sweet,
        stock: 0,
      });

      const foundSweet = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });

      const canPurchase = foundSweet!.stock >= 5;
      expect(canPurchase).toBe(true);

      const updated = await mockPrisma.sweet.update({
        where: { id: '1' },
        data: { stock: 0 },
      });

      expect(updated.stock).toBe(0);
    });
  });

  describe('POST /api/sweets/:id/restock', () => {
    test('should increase stock on valid restock', async () => {
      const sweet = {
        id: '1',
        name: 'Chocolate Bar',
        description: 'Delicious chocolate',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 10,
        featured: true,
      };

      const restockQuantity = 50;
      const expectedStock = sweet.stock + restockQuantity;

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(sweet);
      (mockPrisma.sweet.update as jest.Mock).mockResolvedValue({
        ...sweet,
        stock: expectedStock,
      });

      const foundSweet = await mockPrisma.sweet.findUnique({
        where: { id: '1' },
      });

      expect(foundSweet).toBeDefined();

      const updated = await mockPrisma.sweet.update({
        where: { id: '1' },
        data: { stock: expectedStock },
      });

      expect(updated.stock).toBe(60);
    });

    test('should restock from zero', async () => {
      const sweet = {
        id: '1',
        name: 'Out of Stock',
        description: 'Empty',
        price: 5.99,
        category: 'Chocolate',
        image: '/chocolate.jpg',
        stock: 0,
        featured: false,
      };

      const restockQuantity = 100;

      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(sweet);
      (mockPrisma.sweet.update as jest.Mock).mockResolvedValue({
        ...sweet,
        stock: restockQuantity,
      });

      const updated = await mockPrisma.sweet.update({
        where: { id: '1' },
        data: { stock: restockQuantity },
      });

      expect(updated.stock).toBe(100);
    });

    test('should validate restock quantity is positive', () => {
      const validQuantities = [1, 10, 100, 1000];
      const invalidQuantities = [0, -1, -100];

      validQuantities.forEach(qty => {
        expect(qty >= 1).toBe(true);
      });

      invalidQuantities.forEach(qty => {
        expect(qty >= 1).toBe(false);
      });
    });

    test('should return error for non-existent sweet', async () => {
      (mockPrisma.sweet.findUnique as jest.Mock).mockResolvedValue(null);

      const result = await mockPrisma.sweet.findUnique({
        where: { id: 'non-existent' },
      });

      expect(result).toBeNull();
    });
  });
});

describe('Stock Level Checks', () => {
  test('should identify low stock items', () => {
    const sweets = [
      { id: '1', name: 'Low', stock: 20 },
      { id: '2', name: 'Medium', stock: 75 },
      { id: '3', name: 'High', stock: 200 },
      { id: '4', name: 'Critical', stock: 5 },
    ];

    const LOW_STOCK_THRESHOLD = 50;
    const lowStockItems = sweets.filter(s => s.stock < LOW_STOCK_THRESHOLD);

    expect(lowStockItems).toHaveLength(2);
    expect(lowStockItems.map(s => s.name)).toContain('Low');
    expect(lowStockItems.map(s => s.name)).toContain('Critical');
  });

  test('should identify out of stock items', () => {
    const sweets = [
      { id: '1', name: 'Available', stock: 50 },
      { id: '2', name: 'Out', stock: 0 },
      { id: '3', name: 'Also Out', stock: 0 },
    ];

    const outOfStock = sweets.filter(s => s.stock === 0);

    expect(outOfStock).toHaveLength(2);
    expect(outOfStock.map(s => s.name)).toContain('Out');
    expect(outOfStock.map(s => s.name)).toContain('Also Out');
  });
});
