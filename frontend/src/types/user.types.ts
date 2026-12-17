
import type { UserRole } from "./auth.types";

export interface UserReference {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type UserAssignment = UserReference | string | null;

export interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;

  parentId: UserAssignment;
  adminId: UserAssignment;
  moderatorId: UserAssignment;

  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role: Exclude<UserRole, "super_admin">;
  adminId?: string;
  moderatorId?: string;
}

export interface UpdateUserInput {
  name?: string;
  email?: string;
  adminId?: string;
  moderatorId?: string;
}

export interface UserPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserListResponse {
  success: boolean;
  data: ManagedUser[];
  pagination: UserPagination;
}

export interface SingleUserResponse {
  success: boolean;
  message?: string;
  data: {
    user: ManagedUser;
  };
}

export interface UserMutationResponse {
  success: boolean;
  message: string;
  data: {
    user: ManagedUser | {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      isActive: boolean;
    };
  };
}

export interface UserListFilters {
  page?: number;
  limit?: number;
  role?: UserRole;
  status?: "active" | "inactive";
}
