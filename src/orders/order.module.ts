import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';
import { EventsModule } from '../events/events.module.js';
import { CartModule } from '../cart/cart.module.js';
import { PaymentResultConsumerService } from './payment-result-consumer/payment-result-consumer.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([Order]), CartModule, EventsModule],
    providers: [OrdersService, PaymentResultConsumerService],
    controllers: [OrdersController],
    exports: [OrdersService, PaymentResultConsumerService],
})
export class OrderModule { }
