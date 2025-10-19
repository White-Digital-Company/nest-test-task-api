import { roles } from '../db/schema';

export type Payload = {
  id: number;
  name: string;
  email: string;
  role: (typeof roles)[number];
};
