import { roles } from '../db/schema';

export type Payload = { id: number; name: string; role: typeof roles[number] };
