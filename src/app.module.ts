import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { AuthenticationModule } from './authentication/authentication.module';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtAuthGuard } from './config/jwt-auth.guard';

@Module({
    imports: [
        PrismaModule,
        UsersModule,
        AuthenticationModule,
        ConfigModule.forRoot({
            isGlobal: true,
        }),
    ],
    controllers: [AppController],
    providers: [AppService, JwtAuthGuard],
    exports: [JwtAuthGuard]
})
export class AppModule { }
