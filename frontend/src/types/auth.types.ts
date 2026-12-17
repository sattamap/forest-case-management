
export type UserRole =
  | "super_admin"
  | "admin"
  | "moderator"
  | "data_entry";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
}

export interface ApiResponse {
  success: boolean;
  message: string;
}
