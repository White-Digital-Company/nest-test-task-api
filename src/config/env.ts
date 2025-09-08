import 'dotenv/config';
import { Global, Module } from '@nestjs/common';
import { z } from 'zod';

const RawEnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5173),
  DATABASE_URL: z.string().trim().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
});

const EnvSchema = RawEnvSchema.transform((v) => ({
  ...v,
  corsOrigins: v.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean),
}));

type Env = z.infer<typeof EnvSchema>;

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `${i.path.join('.')}: ${i.message}`)
    .join('\n - ');
  console.error(`Invalid environment variables:\n - ${issues}`);
}

export const ENV: Env = parsed.data;

@Global()
@Module({
  providers: [{ provide: 'ENV', useValue: ENV }],
  exports: ['ENV'],
})
export class EnvModule {}