import axiosClient from "./axiosClient";

export const adminApi = {
  getStudents: async () => {
    const response = await axiosClient.get("/admin/students");
    return response.data.students;
  },

  getRecruiters: async () => {
    const response = await axiosClient.get("/admin/recruiters");
    return response.data.recruiters;
  },

  getUser: async (id: number | string) => {
    const response = await axiosClient.get(`/admin/users/${id}`);
    return response.data.user;
  },

  updateUser: async (id: number | string, data: any) => {
    const response = await axiosClient.patch(`/admin/users/${id}`, data);
    return response.data.user;
  },

  deleteUser: async (id: number | string) => {
    const response = await axiosClient.delete(`/admin/users/${id}`);
    return response.data;
  },
};
