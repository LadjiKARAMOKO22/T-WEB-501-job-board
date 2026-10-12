import axiosClient from "./axiosClient";
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  User,
} from "../types";

export const authApi = {
  // Connexion
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await axiosClient.post("/auth/login", credentials);
    return response.data;
  },

  // Inscription
  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const response = await axiosClient.post("/auth/register", userData);
    return response.data;
  },

  // Récupérer le profil de l'utilisateur connecté
  getMe: async (): Promise<{ user: User }> => {
    const response = await axiosClient.get("/auth/me");
    return response.data;
  },
};

export default authApi;
