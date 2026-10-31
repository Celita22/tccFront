export type UserRole =
  | 'STUDENT'
  | 'COMPANY'
  | 'EXTENSION'
  | 'ADMIN';

export type AccountStatus =
  | 'ACTIVE'
  | 'SUSPENDED'
  | 'DISABLED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  emailVerified: boolean;
}