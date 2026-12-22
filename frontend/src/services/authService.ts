import { api } from "@/services/api";
import type {
  ApiResponse,
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  SignupRequest,
} from "@/types/api";

export const authService = {
  async login(payload: LoginRequest): Promise<ApiResponse> {
    const { data } = await api.post<ApiResponse>("/api/auth/login", payload);
    return data;
  },

  async signup(payload: SignupRequest): Promise<ApiResponse> {
    const { data } = await api.post<ApiResponse>("/api/auth/signup", payload);
    return data;
  },

  async verifyEmail(token: string): Promise<ApiResponse> {
    const { data } = await api.get<ApiResponse>("/api/auth/verify", { params: { token } });
    return data;
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<ApiResponse> {
    const { data } = await api.post<ApiResponse>("/api/auth/forgot-password", payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ApiResponse> {
    const { data } = await api.post<ApiResponse>("/api/auth/reset-password", payload);
    return data;
  },

  async logout(): Promise<ApiResponse> {
    const { data } = await api.post<ApiResponse>("/api/auth/logout");
    return data;
  },
};
