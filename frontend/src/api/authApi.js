import axiosClient from "./axiosClient";

export const authApi = {
  // Connexion
  login: async (credentials) => {
    const response = await axiosClient.post("/auth/login", credentials);
    return response.data;
  },

  // Inscription
  register: async (userData) => {
    const response = await axiosClient.post("/auth/register", userData);
    return response.data;
  },

  // Récupérer le profil de l'utilisateur connecté
  getMe: async () => {
    const response = await axiosClient.get("/auth/me");
    return response.data;
  },
};

export default authApi;
