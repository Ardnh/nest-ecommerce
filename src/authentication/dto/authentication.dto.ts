import { IsEmail, IsString, Length } from "class-validator";

export class LoginDto {

    @IsEmail()
    @IsString()
    email: string

    @Length(5)
    @IsString()
    password: string

}