import { IsEmail, IsString, MinLength, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import * as zod from 'zod';

export const CreateUserSchema = zod.object({
  email: zod.email(),
  password: zod.string().min(6),
  name: zod.string().min(1),
  role: zod.enum(['USER', 'ADMIN']).optional(),
  isBlocked: zod.boolean().optional(),
});

export const UpdateUserSchema = zod.object({
  email: zod.email().optional(),
  password: zod.string().min(6).optional(),
  name: zod.string().min(1).optional(),
  role: zod.enum(['USER', 'ADMIN']).optional(),
  isBlocked: zod.boolean().optional(),
});

export class CreateUserDto {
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

  @ApiProperty({ enum: ['USER', 'ADMIN'], default: 'USER' })
  @IsOptional()
  role: 'USER' | 'ADMIN';

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  isBlocked: boolean;
}

export class UpdateUserDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(1)
  name?: string;

  @ApiProperty({ enum: ['USER', 'ADMIN'], required: false })
  @IsOptional()
  role?: 'USER' | 'ADMIN';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isBlocked?: boolean;
}