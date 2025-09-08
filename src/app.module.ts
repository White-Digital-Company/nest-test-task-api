import { Module } from '@nestjs/common';
import { EnvModule } from './config/env';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './endpoints/auth/auth.module';
import { UsersModule } from './endpoints/users/users.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './common/guards/auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { BlockedGuard } from './common/guards/blocked.guard';
import { NotesModule } from './endpoints/notes/notes.module';

@Module({
  imports: [
    EnvModule,
    JwtModule.registerAsync({
      inject: ['ENV'],
      useFactory: (env: any) => ({
        secret: env.JWT_SECRET,
        signOptions: { expiresIn: env.JWT_EXPIRES_IN },
      }),
    }),
    AuthModule,
    UsersModule,
    NotesModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: BlockedGuard },
  ],
})
export class AppModule {}
