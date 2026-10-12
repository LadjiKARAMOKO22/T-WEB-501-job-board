import axiosClient from "./axiosClient";
import type { Resume } from "../types";

export const resumeApi = {
  getMyResumes: async (): Promise<Resume[]> => {
    const response = await axiosClient.get<{ resumes: Resume[] }>("/resumes");
    return response.data.resumes;
  },

  uploadResume: async (file: File): Promise<Resume> => {
    const formData = new FormData();
    formData.append("resume", file);

    const response = await axiosClient.post<{ message: string; resume: Resume }>(
      "/resumes",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data.resume;
  },

  deleteResume: async (id: number): Promise<{ message: string }> => {
    const response = await axiosClient.delete<{ message: string }>(`/resumes/${id}`);
    return response.data;
  },
};
