import { Module } from '@nestjs/common';
import { NotesController } from './notes.controller';
import { NotesService } from './notes.service';
import { AuthService } from '../auth/auth.service';

@Module({
  controllers: [NotesController],
  providers: [NotesService, AuthService],
})
export class NotesModule {}
