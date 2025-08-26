import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { PrismaModule } from './database/prisma.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductModule } from './modules/product/product.module';
import { ProductService } from './modules/product/product.service';
import { RedisModule } from './redis/redis.module';
import { RedisService } from './redis/redis.service';
import { HealthController } from './health/redis.controller';

@Module({
    imports: [
        PrismaModule,
        UsersModule,
        AuthenticationModule,
        CategoryModule,
        ConfigModule.forRoot({
            isGlobal: true
        }),
        ProductModule,
        RedisModule
    ],
    providers: [ProductService, RedisService],
    controllers: [HealthController]
})
export class AppModule {}
