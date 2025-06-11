import { Body, Controller, Inject, LoggerService, Post, } from '@nestjs/common';
import { LoginDto } from '../dto/authentication.dto';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';

@Controller('auth')
export class AuthenticationController {

    constructor(@Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: LoggerService) { }

    @Post('/login')
    login(@Body() body: LoginDto) {

        console.log("login req")
        console.log(body)
        this.logger.log('login attemp');
        this.logger.log(`Login data: email ${body.email}`)

        return body
    }

    @Post('/register')
    register() {

        return "this is register"
    }

    @Post('/logout')
    logout() {

        return "this is logout"
    }

    @Post('/refresh-token')
    refreshToken() {

        return "this is refresh token"
    }

}
