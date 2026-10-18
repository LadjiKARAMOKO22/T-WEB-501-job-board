import type { UserRole } from "../types";

/**
 * Affiche le bouton « Postuler » aux candidats et aux visiteurs (redirigés vers la connexion).
 * Recruteurs et admins ne postulent pas.
 */
export const canApplyToOffers = (role?: UserRole) =>
  !role || role === "STUDENT";
