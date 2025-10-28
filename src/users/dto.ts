import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';

const nameSchema = z.string().min(1).max(255);
const passwordSchema = z.string().min(8);
const roleSchema = z.enum(['USER', 'ADMIN']);

const baseUserFields = {
  name: nameSchema,
  email: z.string().email(),
};

const baseUpdateFields = {
  name: nameSchema.optional(),
  password: passwordSchema.optional(),
};

export const UserSchema = z.object({
  id: z.number(),
  ...baseUserFields,
  role: roleSchema,
  blocked: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const CreateUserSchema = z.object({
  ...baseUserFields,
  password: passwordSchema,
  role: roleSchema.optional(),
  blocked: z.boolean().optional(),
});

export const UpdateOwnProfileSchema = z.object(baseUpdateFields);

export const AdminUpdateUserSchema = z.object({
  ...baseUpdateFields,
  role: roleSchema.optional(),
  blocked: z.boolean().optional(),
});

export class UserDto extends createZodDto(UserSchema) {}
export class CreateUserDto extends createZodDto(CreateUserSchema) {}
export class UpdateOwnProfileDto extends createZodDto(UpdateOwnProfileSchema) {}
export class AdminUpdateUserDto extends createZodDto(AdminUpdateUserSchema) {}