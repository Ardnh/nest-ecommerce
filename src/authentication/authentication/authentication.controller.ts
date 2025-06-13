import { Body, ConflictException, Controller, Inject, InternalServerErrorException, LoggerService, NotFoundException, Post, UnauthorizedException, } from '@nestjs/common';
import { LoginDto, RegisterDto } from '../dto/authentication.dto';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AuthenticationService } from './authentication.service';

@Controller('auth')
export class AuthenticationController {

    constructor(
        @Inject(WINSTON_MODULE_NEST_PROVIDER) private readonly logger: LoggerService,
        private readonly authService: AuthenticationService,
    ) { }

    @Post('/login')
    async login(@Body() body: LoginDto) {

        try {
            return await this.authService.login(body)
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof UnauthorizedException) {
                throw error;
            }
            throw new InternalServerErrorException();
        }

    }

    @Post('/register')
    async registerUser(@Body() body: RegisterDto) {

        try {

            return await this.authService.regsiterUser(body)

        } catch (error) {
            if (error instanceof NotFoundException || error instanceof UnauthorizedException || error instanceof ConflictException) {
                throw error;
            }
            throw new InternalServerErrorException();
        }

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
