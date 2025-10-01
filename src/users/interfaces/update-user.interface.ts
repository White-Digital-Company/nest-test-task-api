import { CreateUserInterface } from './create-user.interface';

export interface UpdateUserInterface extends Partial<Omit<CreateUserInterface, 'password'>> {
  password?: string;
}