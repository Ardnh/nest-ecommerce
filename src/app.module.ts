import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './modules/users/users.module';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { PrismaModule } from './database/prisma.module';
import { CategoryModule } from './modules/category/category.module';
import { ProductModule } from './modules/product/product.module';
import { ProductService } from './modules/product/product.service';

@Module({
    imports: [
        PrismaModule,
        UsersModule,
        AuthenticationModule,
        CategoryModule,
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        ProductModule,
    ],
    providers: [ProductService],
})
export class AppModule { }
