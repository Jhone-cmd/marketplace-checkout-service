import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { EventsModule } from '../events/events.module.js';
import { RabbitMQHealthIndicator } from './rabbitmq.health-indicator.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [TerminusModule, EventsModule],
  controllers: [HealthController],
  providers: [RabbitMQHealthIndicator],
})
export class HealthModule { }
