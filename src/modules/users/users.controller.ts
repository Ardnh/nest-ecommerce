import { Controller, Delete, Get, Put, Request, UseGuards, Headers, ConflictException, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtAuthGuard } from 'src/config/jwt-auth.guard';

@Controller('users')
export class UsersController {

    @UseGuards(JwtAuthGuard)
    @Get('/')
    async getUserByToken(
        @Request() req: any,
        @Headers('authorization') authHeader: string
    ) {

        try {

            return {
                token: authHeader,
                tokenData: req.user
            }
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof UnauthorizedException || error instanceof ConflictException) {
                throw error;
            }
            throw new InternalServerErrorException();
        }

    }

    @UseGuards(JwtAuthGuard)
    @Put('/')
    async updateUser() {

    }

    @Delete('/:id')
    async deleteUser() {

    }
}
