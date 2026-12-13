import type {
  AuthResponse,
  LoginInput,
  RegisterInput,
  User,
} from "../types/auth.types";
import api from "./api";

const authService = {
  async login(data: LoginInput): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/login", data);
    return response.data;
  },

  async register(data: RegisterInput): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>("/auth/register", data);
    return response.data;
  },

  async getMe(): Promise<User> {
    const response = await api.get<{ message: string; user: User }>("/auth/me");

    return response.data.user;
  },
};

export default authService;
