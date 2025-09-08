import { z } from 'zod';
import { ROLE_VALUES, Role } from '../enums/roles';

export const RolesSchema = z.enum(ROLE_VALUES as readonly [Role, ...Role[]]);
export type { Role };