import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { resumeApi } from "../api/resumeApi";
import { queryKeys } from "../lib/queryKeys";

/**
 * Hook pour récupérer la liste des CVs de l'utilisateur connecté.
 */
export function useResumes() {
  return useQuery({
    queryKey: queryKeys.resumes.lists(),
    queryFn: resumeApi.getMyResumes,
  });
}

/**
 * Hook de mutation pour uploader un nouveau CV.
 * Invalide automatiquement le cache des CVs en cas de succès.
 */
export function useUploadResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => resumeApi.uploadResume(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resumes.all });
    },
  });
}

/**
 * Hook de mutation pour supprimer un CV.
 * Invalide automatiquement le cache des CVs en cas de succès.
 */
export function useDeleteResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => resumeApi.deleteResume(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resumes.all });
    },
  });
}
