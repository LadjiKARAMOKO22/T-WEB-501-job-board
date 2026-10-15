import { useQuery } from "@tanstack/react-query";
import { getMyApplications } from "../api/applicationApi";
import { queryKeys } from "../lib/queryKeys";

/**
 * Hook pour récupérer les candidatures de l'utilisateur connecté.
 * Utilise GET /api/applications/me avec le token Bearer automatique.
 */
export function useMyApplications() {
  return useQuery({
    queryKey: queryKeys.applications.mine(),
    queryFn: getMyApplications,
  });
}
