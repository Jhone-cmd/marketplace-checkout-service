import { Test, TestingModule } from '@nestjs/testing';
import { ParseUUIDPipe } from '@nestjs/common';
import { describe, it, expect, beforeEach, vi, type Mocked } from 'vitest';
import { CartController } from './cart.controller.js';
import { CartService } from './cart.service.js';
import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { CartStatus } from './enums/cart-status.enum.js';

describe('CartController', () => {
  let controller: CartController;
  let cartService: Mocked<CartService>;

  const mockCartService = {
    addItem: vi.fn(),
    getCart: vi.fn(),
    removeItem: vi.fn(),
    completeCart: vi.fn(),
  };

  const mockReq = {
    user: {
      id: 'user-uuid',
      email: 'user@example.com',
      role: 'USER',
    },
  };

  const productId = '550e8400-e29b-41d4-a716-446655440000';
  const itemId = '660e8400-e29b-41d4-a716-446655440001';
  const cartId = '770e8400-e29b-41d4-a716-446655440002';

  const mockCart = {
    id: cartId,
    userId: mockReq.user.id,
    status: CartStatus.ACTIVE,
    total: 99.99,
    items: [
      {
        id: itemId,
        cartId,
        productId,
        productName: 'Test Product',
        price: 99.99,
        quantity: 1,
        subtotal: 99.99,
      },
    ],
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartController],
      providers: [
        { provide: CartService, useValue: mockCartService },
      ],
    }).compile();

    controller = module.get<CartController>(CartController);
    cartService = module.get(CartService);
  });

  describe('addItem', () => {
    it('delegates to cartService.addItem with user id and dto', async () => {
      const dto: AddCartItemDto = { productId, quantity: 1 };
      cartService.addItem.mockResolvedValue(mockCart as never);

      const result = await controller.addItem(mockReq, dto);

      expect(cartService.addItem).toHaveBeenCalledWith(mockReq.user.id, dto);
      expect(result).toEqual(mockCart);
    });
  });

  describe('getCart', () => {
    it('delegates to cartService.getCart with user id', async () => {
      cartService.getCart.mockResolvedValue(mockCart as never);

      const result = await controller.getCart(mockReq);

      expect(cartService.getCart).toHaveBeenCalledWith(mockReq.user.id);
      expect(result).toEqual(mockCart);
    });
  });

  describe('removeItem', () => {
    it('delegates to cartService.removeItem with user id and itemId', async () => {
      const updatedCart = { ...mockCart, items: [], total: 0 };
      cartService.removeItem.mockResolvedValue(updatedCart as never);

      const result = await controller.removeItem(mockReq, itemId);

      expect(cartService.removeItem).toHaveBeenCalledWith(mockReq.user.id, itemId);
      expect(result).toEqual(updatedCart);
    });

    it('validates UUID format via ParseUUIDPipe', async () => {
      const pipe = new ParseUUIDPipe();
      const validUuid = '660e8400-e29b-41d4-a716-446655440001';

      await expect(pipe.transform(validUuid, { type: 'param', metatype: String, data: 'itemId' }))
        .resolves.toBe(validUuid);
      await expect(pipe.transform('not-a-uuid', { type: 'param', metatype: String, data: 'itemId' }))
        .rejects.toThrow();
    });
  });
});