import axiosClient from "./axiosClient";

export const userApi = {
  getProfile: async () => {
    const response = await axiosClient.get("/users/profile");
    return response.data;
  },

  updateProfile: async (formData: FormData) => {
    const response = await axiosClient.patch("/users/profile", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  updatePassword: async (data: {
    currentPassword: string;
    newPassword: string;
  }) => {
    const response = await axiosClient.patch("/users/profile/password", data);
    return response.data;
  },

  deleteAccount: async () => {
    const response = await axiosClient.delete("/users/profile");
    return response.data;
  },
};
