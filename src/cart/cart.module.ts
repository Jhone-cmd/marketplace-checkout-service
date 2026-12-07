import { Module } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsClientModule } from '../products-client/products-client.module.js';
import { CartItem } from './entities/cart-item.entity.js';
import { Cart } from './entities/cart.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Cart, CartItem]), ProductsClientModule],
  providers: [CartService]
})
export class CartModule { }
