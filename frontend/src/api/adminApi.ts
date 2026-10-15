import type { AdminOfferUpdatePayload } from "../types";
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

  getOffers: async () => {
    const response = await axiosClient.get("/admin/offers");
    return response.data.offers;
  },

  updateOffer: async (id: number | string, data: AdminOfferUpdatePayload) => {
    const response = await axiosClient.patch(`/offers/${id}`, data);
    return response.data;
  },

  deleteOffer: async (id: number | string) => {
    const response = await axiosClient.delete(`/offers/${id}`);
    return response.data;
  },

  getUser: async (id: number | string) => {
    const response = await axiosClient.get(`/admin/users/${id}`);
    return response.data.user;
  },

  promoteUser: async (id: number | string) => {
    const response = await axiosClient.post(`/admin/users/${id}/promote`);
    return response.data.user;
  },

  demoteUser: async (id: number | string) => {
    const response = await axiosClient.post(`/admin/users/${id}/demote`);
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
