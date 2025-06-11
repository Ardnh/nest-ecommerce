import { Module } from '@nestjs/common';
import { AuthenticationService } from './authentication/authentication.service';
import { AuthenticationController } from './authentication/authentication.controller';
import { WinstonModule } from 'nest-winston';
import { winstonLoggerConfig } from 'src/config/winston.config';

@Module({
    imports: [
        WinstonModule.forRoot(winstonLoggerConfig),
    ],
    providers: [AuthenticationService],
    controllers: [AuthenticationController]
})
export class AuthenticationModule { }
