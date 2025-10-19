import { NoteDto } from '@/modules/notes/dto/Note.dto';
import { UserDto } from '@/modules/users/dto/User.dto';
import { Request } from 'express';

export type RequestWithUser = Request & { user: UserDto };
export type RequestWithUserAndNote = Request & {
  user: UserDto;
  note: NoteDto;
};
