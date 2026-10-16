import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { userApi } from "../api/userApi";
import { queryKeys } from "../lib/queryKeys";

/**
 * Hook pour récupérer le profil complet de l'utilisateur connecté.
 */
export function useUserProfile() {
  return useQuery({
    queryKey: queryKeys.user.profile(),
    queryFn: userApi.getProfile,
  });
}

/**
 * Hook de mutation pour mettre à jour les informations du profil.
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (formData: FormData) => userApi.updateProfile(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.user.all });
    },
  });
}

/**
 * Hook de mutation pour changer son mot de passe.
 */
export function useUpdatePassword() {
  return useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      userApi.updatePassword(data),
  });
}

/**
 * Hook de mutation pour supprimer son propre compte.
 */
export function useDeleteAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: userApi.deleteAccount,
    onSuccess: () => {
      // Nettoie tout le cache en mémoire lors de la suppression de compte
      queryClient.clear();
    },
  });
}
