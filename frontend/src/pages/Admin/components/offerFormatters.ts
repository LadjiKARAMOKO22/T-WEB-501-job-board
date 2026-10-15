import type {
  AdminOffer,
  AdminOfferApplication,
  ContractType,
} from "../../../types";

export type ApplicationStatus = AdminOfferApplication["status"];

export const contractTypeLabel: Record<ContractType, string> = {
  CDI: "CDI",
  CDD: "CDD",
  ALT: "Alternance",
  STAGE: "Stage",
};

export const contractTypeClass: Record<ContractType, string> = {
  CDI: "bg-indigo-50 text-indigo-700",
  CDD: "bg-sky-50 text-sky-700",
  ALT: "bg-violet-50 text-violet-700",
  STAGE: "bg-orange-50 text-orange-700",
};

export const applicationStatusLabel: Record<ApplicationStatus, string> = {
  PENDING: "En attente",
  ACCEPTED: "Acceptée",
  REJECTED: "Refusée",
};

export const applicationStatusClass: Record<ApplicationStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

export const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
};

export const formatDateTime = (dateString?: string) => {
  if (!dateString) return "N/A";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
};

export const formatSalary = (offer: AdminOffer) => {
  const { salary_min, salary_max } = offer;
  if (salary_min && salary_max) {
    return salary_min === salary_max
      ? `${salary_min.toLocaleString("fr-FR")} €`
      : `${salary_min.toLocaleString("fr-FR")} - ${salary_max.toLocaleString("fr-FR")} €`;
  }
  if (salary_min) return `À partir de ${salary_min.toLocaleString("fr-FR")} €`;
  if (salary_max) return `Jusqu'à ${salary_max.toLocaleString("fr-FR")} €`;
  return "Non renseigné";
};

export const getOwnerName = (offer: AdminOffer) =>
  `${offer.owner.firstname} ${offer.owner.lastname}`.trim();

export const getInitials = (firstname?: string, lastname?: string) =>
  `${firstname?.[0] ?? ""}${lastname?.[0] ?? ""}`.toUpperCase() || "?";

export const countPendingApplications = (offer: AdminOffer) =>
  offer.applications.filter((application) => application.status === "PENDING")
    .length;

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  const message = (error as { response?: { data?: { message?: string } } })
    ?.response?.data?.message;
  return message || fallback;
};
