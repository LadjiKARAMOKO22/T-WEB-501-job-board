import type { UserRole } from "../types";

/** Seuls les candidats (ou visiteurs non connectés) postulent : recruteurs et admins non. */
export const canApplyToOffers = (role?: UserRole) =>
  !role || role === "STUDENT";
