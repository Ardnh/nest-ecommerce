import { Module } from '@nestjs/common';
import { CategoryController } from './category.controller';
import { CategoryService } from './category.service';
import { PrismaModule } from 'src/database/prisma.module';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';
import { winstonLoggerConfig } from 'src/config/winston.config';
import { WinstonModule } from 'nest-winston';

@Module({
    imports: [
        WinstonModule.forRoot(winstonLoggerConfig),
        PrismaModule
    ],
    controllers: [CategoryController],
    providers: [CategoryService, JwtAuthGuard]
})
export class CategoryModule { }
