import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { OrdersService } from './orders.service.js';
import { OrdersController } from './orders.controller.js';

@Module({
    imports: [TypeOrmModule.forFeature([Order]),],
    providers: [OrdersService],
    controllers: [OrdersController],
})
export class OrderModule { }
