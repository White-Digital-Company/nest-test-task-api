import { Module } from '@nestjs/common'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { UsersModule } from './users/users.module'
import { AuthModule } from './auth/auth.module'
import { DatabaseModule } from './db/db.module'
import { NotesModule } from './notes/notes.module'
import { ConfigModule } from '@nestjs/config'

@Module({
  imports: [
    UsersModule,
    AuthModule,
    DatabaseModule,
    NotesModule,
    ConfigModule.forRoot({ isGlobal: true }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
