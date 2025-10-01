export interface CreateUserInterface {
  email: string;
  password: string;
  role?: 'USER' | 'ADMIN';
}