import { formatEuro } from "@/lib/formatters";
import type {
  AdminOffer,
  AdminOfferApplication,
  ContractType,
} from "../../../types";

export type ApplicationStatus = AdminOfferApplication["status"];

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

export const formatSalary = (offer: AdminOffer) => {
  const { salary_min, salary_max } = offer;
  if (salary_min && salary_max) {
    return salary_min === salary_max
      ? formatEuro(salary_min)
      : `${salary_min.toLocaleString("fr-FR")} - ${formatEuro(salary_max)}`;
  }
  if (salary_min) return `À partir de ${formatEuro(salary_min)}`;
  if (salary_max) return `Jusqu'à ${formatEuro(salary_max)}`;
  return "Non renseigné";
};

export const getOwnerName = (offer: AdminOffer) =>
  `${offer.owner.firstname} ${offer.owner.lastname}`.trim();

export const countPendingApplications = (offer: AdminOffer) =>
  offer.applications.filter((application) => application.status === "PENDING")
    .length;

export const getApiErrorMessage = (error: unknown, fallback: string) => {
  const message = (error as { response?: { data?: { message?: string } } })
    ?.response?.data?.message;
  return message || fallback;
};
