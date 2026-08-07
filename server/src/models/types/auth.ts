import { User } from "./user";

export interface Authentication {
  isAuthenticated: boolean;
  user: AuthenticateUser | null;
  token?: string | null;
}

export type AuthenticateUser = User;
