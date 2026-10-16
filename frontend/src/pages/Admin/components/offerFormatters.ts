import { formatSalaryRange } from "@/lib/formatters";
import type { AdminOffer, OfferApplicationStatus } from "../../../types";

export {
  applicationStatusClass,
  applicationStatusLabel,
  contractTypeClass,
} from "@/lib/formatters";
export { getApiErrorMessage } from "@/lib/utils";

export type ApplicationStatus = OfferApplicationStatus;

export const formatSalary = (offer: AdminOffer) =>
  formatSalaryRange(offer.salary_min, offer.salary_max);

export const getOwnerName = (offer: AdminOffer) =>
  `${offer.owner.firstname} ${offer.owner.lastname}`.trim();

export const countPendingApplications = (offer: AdminOffer) =>
  offer.applications.filter((application) => application.status === "PENDING")
    .length;
