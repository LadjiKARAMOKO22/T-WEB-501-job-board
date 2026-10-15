import type { UserRole } from "../types";

/** Les recruteurs publient des offres mais ne postulent pas. */
export const canApplyToOffers = (role?: UserRole) => role !== "RECRUITER";
