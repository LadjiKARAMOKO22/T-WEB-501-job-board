import { QueryClient } from "@tanstack/react-query";

/**
 * Configuration optimisée de TanStack Query
 * 
 * - staleTime (2 min) : Les données sont considérées fraîches pendant 2 minutes,
 *   évitant les refetchs inutiles lors des navigations rapides.
 * - gcTime (10 min) : Les données restent en mémoire 10 minutes après démontage.
 * - refetchOnWindowFocus (false) : Évite les requêtes surprise au retour sur l'onglet.
 * - retry (1) : 1 réessai automatique en cas d'erreur réseau ponctuelle.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 10,
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 0,
    },
  },
});

export default queryClient;
