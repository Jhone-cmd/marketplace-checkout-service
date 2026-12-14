import { Controller, Get } from '@nestjs/common';
import {
    HealthCheck,
    HealthCheckService,
    TypeOrmHealthIndicator,
} from '@nestjs/terminus';
import { Public } from '../auth/decorators/public.decorator.js';
import { RabbitMQHealthIndicator } from './rabbitmq.health-indicator.js';


@Controller('health')
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private db: TypeOrmHealthIndicator,
        private rabbitmq: RabbitMQHealthIndicator,
    ) { }

    @Public()
    @Get()
    @HealthCheck()
    check() {
        return this.health.check([
            () => this.db.pingCheck('database'),
            () => this.rabbitmq.isHealthy('rabbitmq'),
        ]);
    }
}
