import { Inject, Injectable, LoggerService, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { DbService } from 'src/database/prisma.service';
import { UsersService } from 'src/modules/users/users.service';
import { LoginDto, RegisterDto } from './dto/authentication.dto';
import * as bcrypt from 'bcrypt'
import { User } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './model';

@Injectable()
export class AuthenticationService {

    constructor(
        @Inject(WINSTON_MODULE_NEST_PROVIDER)
        private readonly logger: LoggerService,

        private readonly db: DbService,
        private readonly userService: UsersService,
        private jwtService: JwtService
    ) { }

    async login(data: LoginDto) {

        const user = await this.userService.findByEmail(data.email)
        if (!user) {
            throw new NotFoundException("User not found")
        }

        const passwordIsValid = await bcrypt.compare(data.password, user.password)
        if (!passwordIsValid) {
            throw new UnauthorizedException("Invalid password")
        }

        const jwtPayload: JwtPayload = {
            id: user.id,
            username: user.username,
            role: user.role
        }
        const token = this.jwtService.sign(jwtPayload)

        return {
            token
        }

    }

    async regsiterUser(data: RegisterDto) {

        const result = await this.userService.createNewUser({
            name: data.username,
            email: data.email,
            password: data.password,
            role: 'USER'
        })

        return result
    }

    async validateUser(email: string, password: string): Promise<User | null> {

        const user = await this.userService.findByEmail(email)
        if (!user) return null

        const passwordIsValid = await bcrypt.compare(password, user.password)
        if (!passwordIsValid) return null

        return user

    }

}
