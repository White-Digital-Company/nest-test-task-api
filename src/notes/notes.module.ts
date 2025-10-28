import { Module } from '@nestjs/common';
import { NotesService } from './notes.service';
import { NotesController } from './notes.controller';

/**
 * Module handling notes functionality.
 * Provides CRUD operations for user notes with role-based access control.
 */
@Module({
  providers: [NotesService],
  controllers: [NotesController],
})
export class NotesModule {}
