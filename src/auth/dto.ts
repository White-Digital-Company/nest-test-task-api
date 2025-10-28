import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const nameSchema = z.string().min(1).max(255);
const emailSchema = z.string().email();
const passwordSchema = z.string().min(8);
const roleSchema = z.enum(['USER', 'ADMIN']);

const baseAuthFields = {
  email: emailSchema,
  password: passwordSchema,
};

export const RegisterSchema = z.object({
  ...baseAuthFields,
  name: nameSchema,
});

export const LoginSchema = z.object(baseAuthFields);

export const AuthResponseSchema = z.object({
  access_token: z.string(),
});

export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  email: emailSchema,
  name: nameSchema,
  role: roleSchema,
});

export const RegisterResponseSchema = z.object({
  user: UserProfileSchema,
  access_token: z.string(),
});

export class UserProfileDto extends createZodDto(UserProfileSchema) {}
export class RegisterResponseDto extends createZodDto(RegisterResponseSchema) {}
export class AuthResponseDto extends createZodDto(AuthResponseSchema) {}
export class LoginDto extends createZodDto(LoginSchema) {}
export class RegisterDto extends createZodDto(RegisterSchema) {}
