import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import * as zod from 'zod';

export const RegisterSchema = zod.object({
  email: zod.string().email(),
  password: zod.string().min(6),
  name: zod.string().min(1),
});

export const LoginSchema = zod.object({
  email: zod.string().email(),
  password: zod.string().min(6),
});

export class RegisterDto {
  
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;
  

  @ApiProperty()
  @IsString()
  @MinLength(1)
  name: string;
}

export class LoginDto {
  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty()
  @IsString()
  @MinLength(6)
  password: string;
}