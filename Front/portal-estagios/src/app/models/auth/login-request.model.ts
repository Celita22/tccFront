export interface LoginRequest {
  email: string;
  password: string;
}

export type UserRole =
  | 'STUDENT'
  | 'COMPANY'
  | 'EXTENSION'
  | 'ADMIN';

