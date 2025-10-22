export enum EUserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export interface IUser {
  id: number;
  email: string;
  role: EUserRole;
}

export interface IUserRequestPayload {
  id: number;
  email: string;
  role: EUserRole;
}