import { ConflictException, Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { DbService } from 'prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { CreateUserDto } from '../dto/user.dto';

@Injectable()
export class UsersService {
    constructor(private readonly db: DbService) { }

    async findByEmail(email: string): Promise<User | null> {
        return await this.db.user.findFirstOrThrow({
            where: { email }
        })
    }

    async createNewUser(data: CreateUserDto) {

        const existingUser = await this.db.user.findUnique({
            where: { email: data.email },
        });

        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        const hashPassword = await bcrypt.hash(data.password, 7)
        const insertedData = await this.db.user.create({
            data: {
                username: data.name,
                email: data.email,
                password: hashPassword,
                role: data.role
            }
        })

        const { password, ...user } = insertedData
        return user
    }


}
