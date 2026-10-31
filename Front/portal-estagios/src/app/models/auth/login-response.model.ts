import { UserRole } from "../user/user.model";

export interface LoginResponse {

  accessToken: string;
  tokenType: string;
  expiresIn: number;
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
}
