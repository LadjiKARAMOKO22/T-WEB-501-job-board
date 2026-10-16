import type { OfferFilters } from "../types";

/**
 * Query Key Factory
 *
 * Standardisé selon les recommandations de TanStack Query (TkDodo).
 * Permet un typage strict, prévient les typos et simplifie l'invalidation granulaire :
 *
 * Exemples d'invalidation :
 * - queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }) -> invalide tout l'admin
 * - queryClient.invalidateQueries({ queryKey: queryKeys.admin.students() }) -> uniquement les étudiants
 */
export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },

  offers: {
    all: ["offers"] as const,
    lists: () => [...queryKeys.offers.all, "list"] as const,
    list: (filters?: OfferFilters) =>
      [...queryKeys.offers.lists(), filters ?? {}] as const,
    details: () => [...queryKeys.offers.all, "detail"] as const,
    detail: (id: string | number) =>
      [...queryKeys.offers.details(), String(id)] as const,
  },

  resumes: {
    all: ["resumes"] as const,
    lists: () => [...queryKeys.resumes.all, "list"] as const,
  },

  user: {
    all: ["user"] as const,
    profile: () => [...queryKeys.user.all, "profile"] as const,
  },

  admin: {
    all: ["admin"] as const,
    students: () => [...queryKeys.admin.all, "students"] as const,
    recruiters: () => [...queryKeys.admin.all, "recruiters"] as const,
    offers: () => [...queryKeys.admin.all, "offers"] as const,
    users: () => [...queryKeys.admin.all, "users"] as const,
    user: (id: string | number) =>
      [...queryKeys.admin.users(), String(id)] as const,
  },

  applications: {
    all: ["applications"] as const,
    mine: () => [...queryKeys.applications.all, "mine"] as const,
  },

  notifications: {
    all: ["notifications"] as const,
  },

  recruiter: {
    all: ["recruiter"] as const,
    offers: () => [...queryKeys.recruiter.all, "offers"] as const,
    company: () => [...queryKeys.recruiter.all, "company"] as const,
    applications: (offerId: string | number) =>
      [...queryKeys.recruiter.all, "applications", String(offerId)] as const,
  },
} as const;
