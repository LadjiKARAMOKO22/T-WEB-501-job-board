import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { recruiterApi } from "../api/recruiterApi";
import { queryKeys } from "../lib/queryKeys";
import type {
  OfferApplication,
  OfferApplicationStatus,
  OfferFormPayload,
} from "../types";

/**
 * Offres publiées par le recruteur connecté (ouvertes et fermées),
 * avec le nombre de candidatures reçues et en attente.
 */
export function useMyOffers() {
  return useQuery({
    queryKey: queryKeys.recruiter.offers(),
    queryFn: recruiterApi.getMyOffers,
  });
}

/**
 * Entreprise du recruteur connecté (null tant qu'il n'a rien publié).
 */
export function useMyCompany() {
  return useQuery({
    queryKey: queryKeys.recruiter.company(),
    queryFn: recruiterApi.getMyCompany,
  });
}

export function useCreateOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: OfferFormPayload) => recruiterApi.createOffer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recruiter.offers() });
      // Le premier dépôt peut avoir créé l'entreprise du recruteur
      queryClient.invalidateQueries({
        queryKey: queryKeys.recruiter.company(),
      });
      queryClient.invalidateQueries({ queryKey: queryKeys.offers.all });
    },
  });
}

export function useUpdateOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number | string;
      data: Partial<OfferFormPayload>;
    }) => recruiterApi.updateOffer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recruiter.offers() });
      queryClient.invalidateQueries({ queryKey: queryKeys.offers.all });
    },
  });
}

/**
 * Envoi de l'image de bandeau d'une offre : renvoie le chemin à placer dans le formulaire
 * (l'offre n'est modifiée qu'à l'enregistrement).
 */
export function useUploadOfferImage() {
  return useMutation({
    mutationFn: (file: File) => recruiterApi.uploadOfferImage(file),
  });
}

export function useDeleteOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => recruiterApi.deleteOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.recruiter.offers() });
      queryClient.invalidateQueries({ queryKey: queryKeys.offers.all });
    },
  });
}

/**
 * Candidatures reçues sur une offre (chargées uniquement quand une offre est sélectionnée).
 */
export function useOfferApplications(offerId: number | undefined) {
  return useQuery({
    queryKey: queryKeys.recruiter.applications(offerId ?? ""),
    queryFn: () => recruiterApi.getOfferApplications(offerId!),
    enabled: offerId !== undefined,
  });
}

/**
 * Change le statut d'une candidature avec mise à jour optimiste :
 * l'interface réagit immédiatement et revient en arrière si l'API échoue.
 */
export function useUpdateApplicationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      offerId: number;
      status: OfferApplicationStatus;
    }) => recruiterApi.updateApplicationStatus(id, status),
    onMutate: async ({ id, offerId, status }) => {
      const queryKey = queryKeys.recruiter.applications(offerId);
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<OfferApplication[]>(queryKey);
      queryClient.setQueryData<OfferApplication[]>(queryKey, (current) =>
        current?.map((application) =>
          application.id === id ? { ...application, status } : application,
        ),
      );
      return { previous, queryKey };
    },
    onError: (_error, _variables, context) => {
      if (context) {
        queryClient.setQueryData(context.queryKey, context.previous);
      }
    },
    onSettled: (_data, _error, { offerId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.recruiter.applications(offerId),
      });
      // Met à jour le compteur « à traiter » de la liste des offres
      queryClient.invalidateQueries({ queryKey: queryKeys.recruiter.offers() });
    },
  });
}
