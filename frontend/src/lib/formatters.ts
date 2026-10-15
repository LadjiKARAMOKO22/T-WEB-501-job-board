import type { ContractType } from "../types";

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
