import { Module } from '@nestjs/common';
import { HealthController } from './health.controller.js';
import { TerminusModule } from '@nestjs/terminus';
import { EventsModule } from '../events/events.module.js';
import { RabbitMQHealthIndicator } from './rabbitmq.health-indicator.js';

@Module({
  imports: [TerminusModule, EventsModule],
  controllers: [HealthController],
  providers: [RabbitMQHealthIndicator],
})
export class HealthModule { }
