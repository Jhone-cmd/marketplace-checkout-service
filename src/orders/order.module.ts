import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity.js';
import { OrdersService } from './orders.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([Order]),],
    providers: [OrdersService],
})
export class OrderModule { }
