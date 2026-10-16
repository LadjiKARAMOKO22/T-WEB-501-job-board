import { useQuery } from "@tanstack/react-query";
import { getMyApplications } from "../api/applicationApi";
import { useAuth } from "../context/AuthContext";
import { queryKeys } from "../lib/queryKeys";
import { canApplyToOffers } from "../lib/roles";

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

/**
 * Candidature de l'utilisateur connecté sur une offre (undefined s'il n'a pas postulé
 * ou n'est pas connecté). Partage le cache de useMyApplications.
 */
export function useMyApplicationForOffer(offerId: number) {
  const { isAuthenticated, user } = useAuth();
  // Un recruteur ne postule pas : inutile d'appeler /applications/me
  const enabled = isAuthenticated && canApplyToOffers(user?.role);

  const { data } = useQuery({
    queryKey: queryKeys.applications.mine(),
    queryFn: getMyApplications,
    enabled,
  });

  return enabled
    ? data?.find((application) => application.offer_id === offerId)
    : undefined;
}
