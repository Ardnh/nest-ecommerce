import { IsEmail, IsString, Length } from "class-validator";

export class LoginDto {
    @IsEmail()
    @IsString()
    email: string

    @Length(5)
    @IsString()
    password: string
}

export class RegisterDto {
    @IsString()
    username: string

    @IsString()
    @IsEmail()
    email: string

    @IsString()
    @Length(5)
    password: string
}