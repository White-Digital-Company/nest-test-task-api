export const ROLE_VALUES = ['USER', 'ADMIN'] as const;
export type Role = (typeof ROLE_VALUES)[number];
