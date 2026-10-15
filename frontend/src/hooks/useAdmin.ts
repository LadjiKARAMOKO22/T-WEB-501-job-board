import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../api/adminApi";
import { queryKeys } from "../lib/queryKeys";
import type {
  AdminCompany,
  AdminOffer,
  AdminOfferUpdatePayload,
  AdminUser,
} from "../types";

/**
 * Hook pour récupérer la liste des étudiants (Espace Admin)
 */
export function useAdminStudents() {
  return useQuery<AdminUser[]>({
    queryKey: queryKeys.admin.students(),
    queryFn: adminApi.getStudents,
  });
}

/**
 * Hook pour récupérer la liste des recruteurs / entreprises (Espace Admin)
 */
export function useAdminRecruiters() {
  return useQuery<AdminCompany[]>({
    queryKey: queryKeys.admin.recruiters(),
    queryFn: adminApi.getRecruiters,
  });
}

/**
 * Hook pour récupérer toutes les offres avec leur auteur et leurs candidatures.
 */
export function useAdminOffers() {
  return useQuery<AdminOffer[]>({
    queryKey: queryKeys.admin.offers(),
    queryFn: adminApi.getOffers,
  });
}

export function useUpdateAdminOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number | string;
      data: AdminOfferUpdatePayload;
    }) => adminApi.updateOffer(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.offers() });
      queryClient.invalidateQueries({ queryKey: queryKeys.offers.all });
    },
  });
}

export function useDeleteAdminOffer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => adminApi.deleteOffer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.offers() });
      queryClient.invalidateQueries({ queryKey: queryKeys.offers.all });
    },
  });
}

/**
 * Hook pour récupérer les détails d'un utilisateur par son ID (Espace Admin)
 */
export function useAdminUser(id: string | number | undefined) {
  return useQuery({
    queryKey: queryKeys.admin.user(id ?? ""),
    queryFn: () => adminApi.getUser(id!),
    enabled: id !== undefined && id !== "",
  });
}

/**
 * Hook de mutation pour mettre à jour un utilisateur (ex: ban, edit).
 * Invalide automatiquement les listes et la fiche détaillée de l'utilisateur.
 */
export function useUpdateAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number | string; data: any }) =>
      adminApi.updateUser(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all });
      if (variables.id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.admin.user(variables.id),
        });
      }
    },
  });
}

/**
 * Hook de mutation pour promouvoir un utilisateur en administrateur.
 * Invalide les listes admin et la fiche détaillée de l'utilisateur.
 */
export function usePromoteAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => adminApi.promoteUser(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.user(id) });
    },
  });
}

/**
 * Hook de mutation pour rétrograder un administrateur en utilisateur.
 * Invalide les listes admin et la fiche détaillée de l'utilisateur.
 */
export function useDemoteAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => adminApi.demoteUser(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.user(id) });
    },
  });
}

/**
 * Hook de mutation pour supprimer définitivement un utilisateur (Espace Admin).
 * Invalide automatiquement les listes de l'administration.
 */
export function useDeleteAdminUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number | string) => adminApi.deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all });
    },
  });
}
