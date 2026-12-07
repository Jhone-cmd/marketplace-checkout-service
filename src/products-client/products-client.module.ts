import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ProductsClientService } from './products-client.service.js';

@Module({
    imports: [
        HttpModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => ({
                baseURL: configService.getOrThrow<string>('PRODUCTS_SERVICE_URL'),
                timeout: 5000,
            }),
        }),
    ],
    providers: [ProductsClientService],
    exports: [ProductsClientService],
})
export class ProductsClientModule { }
