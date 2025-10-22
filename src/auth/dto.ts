import { createZodDto } from 'nestjs-zod'
import * as zod from 'zod'

export const RegisterSchema = zod.object({
  email: zod.email(),
  name: zod.string().min(1),
  password: zod.string().min(6),
})

export class RegisterDto extends createZodDto(RegisterSchema) {}

export const LoginSchema = zod.object({
  email: zod.email(),
  password: zod.string().min(6),
})

export class LoginDto extends createZodDto(LoginSchema) {}
