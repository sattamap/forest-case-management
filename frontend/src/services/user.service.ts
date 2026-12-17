
import api from "./api";

import type {
  CreateUserInput,
  UpdateUserInput,
  UserListFilters,
  UserListResponse,
  SingleUserResponse,
  UserMutationResponse,
} from "../types/user.types";

const getAllUsers = async (
  filters: UserListFilters = {}
): Promise<UserListResponse> => {
  const response = await api.get<UserListResponse>("/users", {
    params: filters,
  });

  return response.data;
};

const getUserById = async (
  id: string
): Promise<SingleUserResponse> => {
  const response = await api.get<SingleUserResponse>(`/users/${id}`);

  return response.data;
};

const createUser = async (
  data: CreateUserInput
): Promise<UserMutationResponse> => {
  const response = await api.post<UserMutationResponse>("/users", data);

  return response.data;
};

const updateUser = async (
  id: string,
  data: UpdateUserInput
): Promise<UserMutationResponse> => {
  const response = await api.patch<UserMutationResponse>(
    `/users/${id}`,
    data
  );

  return response.data;
};

const updateUserStatus = async (
  id: string,
  isActive: boolean
): Promise<UserMutationResponse> => {
  const response = await api.patch<UserMutationResponse>(
    `/users/${id}/status`,
    { isActive }
  );

  return response.data;
};

const userService = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
};

export default userService;
