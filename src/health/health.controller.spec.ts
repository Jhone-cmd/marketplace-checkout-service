import { Test } from '@nestjs/testing';
import {
  HealthIndicatorService,
  type HealthIndicatorResult,
} from '@nestjs/terminus';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RabbitmqService } from '../events/rabbitmq/rabbitmq.service.js';
import { RabbitMQHealthIndicator } from './health.controller.js';


describe('RabbitMQHealthIndicator', () => {
  let indicator: RabbitMQHealthIndicator;

  const mockGetConnection = vi.fn();
  const mockGetChannel = vi.fn();
  const mockUp = vi.fn();
  const mockDown = vi.fn();
  const mockCheck = vi.fn();

  beforeEach(async () => {
    vi.clearAllMocks();

    mockCheck.mockReturnValue({
      up: mockUp,
      down: mockDown,
    });

    const moduleRef = await Test.createTestingModule({
      providers: [
        RabbitMQHealthIndicator,
        {
          provide: RabbitmqService,
          useValue: {
            getConnection: mockGetConnection,
            getChannel: mockGetChannel,
          },
        },
        {
          provide: HealthIndicatorService,
          useValue: {
            check: mockCheck,
          },
        },
      ],
    }).compile();

    indicator = moduleRef.get<RabbitMQHealthIndicator>(RabbitMQHealthIndicator);
  });

  it('deve retornar status "up" quando connection e channel existirem', () => {
    const expected: HealthIndicatorResult = {
      rabbitmq: { status: 'up' },
    };

    mockGetConnection.mockReturnValue({ id: 'conn-1' });
    mockGetChannel.mockReturnValue({ id: 'ch-1' });
    mockUp.mockReturnValue(expected);

    const result = indicator.isHealthy('rabbitmq');

    expect(mockGetConnection).toHaveBeenCalledTimes(1);
    expect(mockGetChannel).toHaveBeenCalledTimes(1);
    expect(mockCheck).toHaveBeenCalledWith('rabbitmq');
    expect(mockUp).toHaveBeenCalledTimes(1);
    expect(mockDown).not.toHaveBeenCalled();
    expect(result).toEqual(expected);
  });

  it('deve retornar status "down" quando connection estiver ausente', () => {
    const expected: HealthIndicatorResult = {
      rabbitmq: { status: 'down', message: 'RabbitMQ check failed' },
    };

    mockGetConnection.mockReturnValue(null);
    mockGetChannel.mockReturnValue({ id: 'ch-1' });
    mockDown.mockReturnValue(expected);

    const result = indicator.isHealthy('rabbitmq');

    expect(mockCheck).toHaveBeenCalledWith('rabbitmq');
    expect(mockDown).toHaveBeenCalledWith({ message: 'RabbitMQ check failed' });
    expect(mockUp).not.toHaveBeenCalled();
    expect(result).toEqual(expected);
  });

  it('deve retornar status "down" quando channel estiver ausente', () => {
    const expected: HealthIndicatorResult = {
      rabbitmq: { status: 'down', message: 'RabbitMQ check failed' },
    };

    mockGetConnection.mockReturnValue({ id: 'conn-1' });
    mockGetChannel.mockReturnValue(null);
    mockDown.mockReturnValue(expected);

    const result = indicator.isHealthy('rabbitmq');

    expect(mockCheck).toHaveBeenCalledWith('rabbitmq');
    expect(mockDown).toHaveBeenCalledWith({ message: 'RabbitMQ check failed' });
    expect(mockUp).not.toHaveBeenCalled();
    expect(result).toEqual(expected);
  });

  it('deve retornar status "down" quando connection e channel estiverem ausentes', () => {
    const expected: HealthIndicatorResult = {
      rabbitmq: { status: 'down', message: 'RabbitMQ check failed' },
    };

    mockGetConnection.mockReturnValue(null);
    mockGetChannel.mockReturnValue(null);
    mockDown.mockReturnValue(expected);

    const result = indicator.isHealthy('rabbitmq');

    expect(mockDown).toHaveBeenCalledWith({ message: 'RabbitMQ check failed' });
    expect(result).toEqual(expected);
  });
});