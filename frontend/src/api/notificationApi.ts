import type { NotificationsResponse } from "../types";
import axiosClient from "./axiosClient";

export const notificationApi = {
  getNotifications: async (): Promise<NotificationsResponse> => {
    const response = await axiosClient.get("/notifications");
    return response.data;
  },

  markAsRead: async (id: number) => {
    const response = await axiosClient.patch(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await axiosClient.patch("/notifications/read-all");
    return response.data;
  },
};
