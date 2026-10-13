import { useQuery, useMutation } from "@tanstack/react-query";
import { getOffers, getOfferById, applyToOffer } from "../api/offers";
import { queryKeys } from "../lib/queryKeys";
import type { OfferFilters, ApplicationPayload } from "../types";

/**
 * Hook pour récupérer la liste filtrée des offres d'emploi.
 * Met en cache les résultats par jeu de filtres ({ q, city, contract }).
 */
export function useOffers(filters: OfferFilters = {}) {
  return useQuery({
    queryKey: queryKeys.offers.list(filters),
    queryFn: () => getOffers(filters),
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
  return useMutation({
    mutationFn: (payload: ApplicationPayload) => applyToOffer(payload),
  });
}
