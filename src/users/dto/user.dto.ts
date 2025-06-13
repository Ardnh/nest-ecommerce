import { Role } from "@prisma/client"
import { IsString, IsEmail, Length } from "class-validator"

export class CreateUserDto {
    @IsString()
    name: string

    @IsString()
    @IsEmail()
    email: string

    @IsString()
    @Length(5)
    password: string

    @IsString()
    role: Role
}
