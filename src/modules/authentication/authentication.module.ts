import { Module } from '@nestjs/common';
import { AuthenticationService } from './authentication.service';
import { AuthenticationController } from './authentication.controller';
import { WinstonModule } from 'nest-winston';
import { winstonLoggerConfig } from 'src/config/winston.config';
import { PrismaModule } from 'src/database/prisma.module';
import { UsersService } from 'src/modules/users/users.service';
import { PassportModule } from '@nestjs/passport';
import { LocalStrategy } from 'src/config/localStrategy.config';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';
import { JwtStrategy } from 'src/config/jwtStrategy.config';

@Module({
    imports: [
        WinstonModule.forRoot(winstonLoggerConfig),
        PrismaModule,
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: async (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET_KEY'),
                signOptions: { expiresIn: '10h' },
            }),
        }),
    ],
    providers: [AuthenticationService, UsersService, LocalStrategy, JwtAuthGuard, JwtStrategy],
    exports: [JwtAuthGuard],
    controllers: [AuthenticationController]
})
export class AuthenticationModule { }
