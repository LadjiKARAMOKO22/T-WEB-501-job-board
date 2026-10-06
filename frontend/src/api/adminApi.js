import axiosClient from "./axiosClient";

export const adminApi = {
  getStudents: async () => {
    const response = await axiosClient.get("/admin/students");
    return response.data.students;
  },
  
  getRecruiters: async () => {
    const response = await axiosClient.get("/admin/recruiters");
    return response.data.recruiters;
  }
};
