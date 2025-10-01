import { CreateNoteInterface } from './create-note.interface';


export interface UpdateNoteInterface extends Partial<Omit<CreateNoteInterface, 'userId'>> {}