import api from "./axiosClient";
import type { Application } from "../types";

/**
 * GET /api/applications/me
 * Récupère les candidatures de l'utilisateur connecté.
 */
export async function getMyApplications(): Promise<Application[]> {
  const { data } = await api.get<Application[]>("/applications/me");
  return data;
}
