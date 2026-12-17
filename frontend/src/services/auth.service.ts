
import api from "./api";

import type {
  AuthResponse,
  LoginCredentials,
  ApiResponse,
} from "../types/auth.types";

const login = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>(
    "/auth/login",
    credentials
  );

  return response.data;
};

const getMe = async (): Promise<AuthResponse> => {
  const response = await api.get<AuthResponse>("/auth/me");

  return response.data;
};

const refresh = async (): Promise<ApiResponse> => {
  const response = await api.post<ApiResponse>("/auth/refresh");

  return response.data;
};

const logout = async (): Promise<ApiResponse> => {
  const response = await api.post<ApiResponse>("/auth/logout");

  return response.data;
};

const authService = {
  login,
  getMe,
  refresh,
  logout,
};

export default authService;
