import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { OrdersController } from './orders.controller.js';
import { OrdersService } from './orders.service.js';
import { Order } from './entities/order.entity.js';
import { OrderStatus } from './enums/order-status.enum.js';

describe('OrdersController', () => {
  let controller: OrdersController;

  const mockOrdersService = {
    checkout: vi.fn(),
    findAll: vi.fn(),
    findOne: vi.fn(),
  };

  const mockRequest = {
    user: {
      id: 'user-uuid',
      email: 'user@example.com',
      role: 'user',
    },
  };

  const orderId = '550e8400-e29b-41d4-a716-446655440000';

  const createMockOrder = (overrides?: Partial<Order>): Order =>
    ({
      id: orderId,
      userId: mockRequest.user.id,
      cartId: 'cart-uuid',
      amount: 99.99,
      status: OrderStatus.PENDING,
      paymentMethod: 'credit_card',
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    }) as Order;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrdersService,
          useValue: mockOrdersService,
        },
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  describe('checkout', () => {
    it('delegates checkout to ordersService with user id and dto', async () => {
      const dto = { paymentMethod: 'credit_card' };
      const createdOrder = createMockOrder();
      mockOrdersService.checkout.mockResolvedValue(createdOrder);

      const result = await controller.checkout(mockRequest, dto);

      expect(mockOrdersService.checkout).toHaveBeenCalledTimes(1);
      expect(mockOrdersService.checkout).toHaveBeenCalledWith(
        mockRequest.user.id,
        dto,
      );
      expect(result).toEqual(createdOrder);
    });

    it('propagates BadRequestException when service rejects checkout', async () => {
      const dto = { paymentMethod: 'credit_card' };
      mockOrdersService.checkout.mockRejectedValue(
        new BadRequestException('Carrinho vazio ou não encontrado'),
      );

      await expect(controller.checkout(mockRequest, dto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('returns all orders for the authenticated user', async () => {
      const orders = [
        createMockOrder(),
        createMockOrder({ id: '660e8400-e29b-41d4-a716-446655440001' }),
      ];
      mockOrdersService.findAll.mockResolvedValue(orders);

      const result = await controller.findAll(mockRequest);

      expect(mockOrdersService.findAll).toHaveBeenCalledTimes(1);
      expect(mockOrdersService.findAll).toHaveBeenCalledWith(
        mockRequest.user.id,
      );
      expect(result).toEqual(orders);
    });
  });

  describe('findOne', () => {
    it('returns a single order for the authenticated user', async () => {
      const order = createMockOrder();
      mockOrdersService.findOne.mockResolvedValue(order);

      const result = await controller.findOne(mockRequest, orderId);

      expect(mockOrdersService.findOne).toHaveBeenCalledTimes(1);
      expect(mockOrdersService.findOne).toHaveBeenCalledWith(
        mockRequest.user.id,
        orderId,
      );
      expect(result).toEqual(order);
    });

    it('propagates NotFoundException when order is not found', async () => {
      mockOrdersService.findOne.mockRejectedValue(
        new NotFoundException('Pedido não encontrado'),
      );

      await expect(controller.findOne(mockRequest, orderId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});