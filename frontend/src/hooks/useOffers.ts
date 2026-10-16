import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getOffers, getOfferById, applyToOffer } from "../api/offers";
import { queryKeys } from "../lib/queryKeys";
import type { OfferFilters, ApplicationPayload } from "../types";

/**
 * Hook pour récupérer la liste filtrée des offres d'emploi.
 * Met en cache les résultats par jeu de filtres ({ q, city, contract }).
 */
export function useOffers(filters: OfferFilters = {}) {
  // On garde seulement les filtres remplis : pas de requête en double
  // ni de paramètres vides dans l'URL (?q=&city=&contract=)
  const params: OfferFilters = {};
  if (filters.q) params.q = filters.q;
  if (filters.city) params.city = filters.city;
  if (filters.contract) params.contract = filters.contract;

  return useQuery({
    queryKey: queryKeys.offers.list(params),
    queryFn: () => getOffers(params),
  });
}

/**
 * Hook pour récupérer le détail d'une offre par son ID.
 */
export function useOffer(id: string | number | undefined) {
  return useQuery({
    queryKey: queryKeys.offers.detail(id ?? ""),
    queryFn: () => getOfferById(id!),
    enabled: id !== undefined && id !== "",
  });
}

/**
 * Hook de mutation pour soumettre une candidature.
 */
export function useApplyToOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ApplicationPayload) => applyToOffer(payload),
    // Met à jour le statut « déjà postulé » des offres
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.applications.mine(),
      });
    },
  });
}
