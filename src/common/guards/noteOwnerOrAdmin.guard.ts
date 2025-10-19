import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { db } from '@/common/db';
import { notes } from '@/common/db/schema';
import { eq } from 'drizzle-orm';
import { Role } from '@/common/types/role.types';

@Injectable()
export class NoteOwnerOrAdminGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const noteId = parseInt(request.params.id, 10);

    if (user.role === Role.ADMIN) {
      return true;
    }

    const note = await db.query.notes.findFirst({
      where: eq(notes.id, noteId),
    });

    if (!note) {
      throw new NotFoundException(`Note with ID ${noteId} not found`);
    }

    request.note = note;
    return note.userId === user.id;
  }
}
