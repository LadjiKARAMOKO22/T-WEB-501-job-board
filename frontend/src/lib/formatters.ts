import type { ContractType, OfferApplicationStatus } from "../types";

type DateInput = string | Date | null | undefined;

const LOCALE = "fr-FR";

// Instances créées une seule fois : Intl.DateTimeFormat est coûteux à construire.
const shortDate = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

const shortDateTime = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const longDate = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const longDateTime = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const formatWith =
  (formatter: Intl.DateTimeFormat) =>
  (value: DateInput, fallback = "N/A") => {
    if (!value) return fallback;
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return formatter.format(date);
  };

/** « 04 oct. 2026 » */
export const formatDate = formatWith(shortDate);

/** « 04 oct. 2026, 10:30 » */
export const formatDateTime = formatWith(shortDateTime);

/** « 4 octobre 2026 » */
export const formatLongDate = formatWith(longDate);

/** « 4 octobre 2026 à 10:30 » */
export const formatLongDateTime = formatWith(longDateTime);

const relativeTime = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** « à l'instant », « il y a 5 minutes », « hier »… */
export const formatRelativeTime = (value: DateInput) => {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  const seconds = (date.getTime() - Date.now()) / 1000;
  for (const [unit, unitSeconds] of RELATIVE_UNITS) {
    if (Math.abs(seconds) >= unitSeconds) {
      return relativeTime.format(Math.round(seconds / unitSeconds), unit);
    }
  }
  return "à l'instant";
};

/** « 1 400 € » */
export const formatEuro = (amount: number) =>
  `${amount.toLocaleString(LOCALE)} €`;

/** « 245.3 Ko » */
export const formatFileSize = (bytes: number) => {
  if (!bytes || bytes <= 0) return "0 Ko";
  const k = 1024;
  const sizes = ["Octets", "Ko", "Mo", "Go"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/** « Camille Recruteur » → « CR » */
export const getInitials = (firstname?: string, lastname?: string) =>
  `${firstname?.[0] ?? ""}${lastname?.[0] ?? ""}`.toUpperCase() || "?";

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  CDI: "CDI",
  CDD: "CDD",
  ALT: "Alternance",
  STAGE: "Stage",
};

/** Libellé lisible d'un type de contrat (renvoie la valeur brute si inconnue). */
export const formatContractType = (type: string) =>
  CONTRACT_TYPE_LABELS[type as ContractType] ?? type;

/** Couleur du badge d'un type de contrat sur les annonces publiques. */
export const contractTypePublicClass: Record<ContractType, string> = {
  CDI: "bg-emerald-100 text-emerald-700",
  CDD: "bg-sky-100 text-sky-700",
  ALT: "bg-violet-100 text-violet-700",
  STAGE: "bg-amber-100 text-amber-700",
};

/** Couleur du badge d'un type de contrat (espaces de gestion). */
export const contractTypeClass: Record<ContractType, string> = {
  CDI: "bg-indigo-50 text-indigo-700",
  CDD: "bg-sky-50 text-sky-700",
  ALT: "bg-violet-50 text-violet-700",
  STAGE: "bg-orange-50 text-orange-700",
};

export const applicationStatusLabel: Record<OfferApplicationStatus, string> = {
  PENDING: "En attente",
  ACCEPTED: "Acceptée",
  REJECTED: "Refusée",
};

export const applicationStatusClass: Record<OfferApplicationStatus, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  ACCEPTED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

/** « 38 000 - 45 000 € », « À partir de 1 400 € »… */
export const formatSalaryRange = (
  min?: number | null,
  max?: number | null,
  fallback = "Non renseigné",
) => {
  if (min && max) {
    return min === max
      ? formatEuro(min)
      : `${min.toLocaleString(LOCALE)} - ${formatEuro(max)}`;
  }
  if (min) return `À partir de ${formatEuro(min)}`;
  if (max) return `Jusqu'à ${formatEuro(max)}`;
  return fallback;
};
