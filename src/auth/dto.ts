import { createZodDto } from 'nestjs-zod'
import * as zod from 'zod'

export const RegisterSchema = zod.object({
  email: zod.email('Invalid email address'),
  name: zod
    .string()
    .min(3, 'min name length is 3')
    .max(20, 'max name length is 20'),
  password: zod.string().min(6, 'min password length is 6'),
})

export class RegisterDto extends createZodDto(RegisterSchema) {}

export const LoginSchema = zod.object({
  email: zod.email('Invalid email address'),
  password: zod.string().min(6, 'min password length is 6'),
})

export class LoginDto extends createZodDto(LoginSchema) {}
