import type {
  OfferApplication,
  OfferApplicationStatus,
  OfferFormPayload,
  RecruiterCompany,
  RecruiterOffer,
} from "../types";
import axiosClient from "./axiosClient";

export const recruiterApi = {
  getMyOffers: async (): Promise<RecruiterOffer[]> => {
    const response = await axiosClient.get("/offers/mine");
    return response.data;
  },

  getMyCompany: async (): Promise<RecruiterCompany | null> => {
    const response = await axiosClient.get("/offers/mine/company");
    return response.data.company;
  },

  createOffer: async (data: OfferFormPayload): Promise<RecruiterOffer> => {
    const response = await axiosClient.post("/offers", data);
    return response.data;
  },

  updateOffer: async (
    id: number | string,
    data: Partial<OfferFormPayload>,
  ): Promise<RecruiterOffer> => {
    const response = await axiosClient.patch(`/offers/${id}`, data);
    return response.data;
  },

  deleteOffer: async (id: number | string) => {
    const response = await axiosClient.delete(`/offers/${id}`);
    return response.data;
  },

  getOfferApplications: async (
    offerId: number | string,
  ): Promise<OfferApplication[]> => {
    const response = await axiosClient.get(`/applications/offer/${offerId}`);
    return response.data;
  },

  updateApplicationStatus: async (
    id: number | string,
    status: OfferApplicationStatus,
  ) => {
    const response = await axiosClient.patch(`/applications/${id}/status`, {
      status,
    });
    return response.data;
  },
};
