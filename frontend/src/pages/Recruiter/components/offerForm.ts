import type {
  ContractType,
  OfferFormPayload,
  RecruiterOffer,
} from "../../../types";

/** État du formulaire d'annonce (les nombres restent des chaînes tant qu'on édite). */
export interface OfferFormState {
  title: string;
  description: string;
  /** Chemin de l'image de bandeau ("" si aucune) */
  image: string;
  contract_type: ContractType;
  city: string;
  zipcode: string;
  sector: string;
  working_time: string;
  salary_min: string;
  salary_max: string;
  level: string[];
  isAvailable: boolean;
  company_name: string;
}

export type OfferFormErrors = Partial<Record<keyof OfferFormState, string>>;

export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MIN_LENGTH = 200;

export const LEVEL_OPTIONS = ["Bac", "Bac+2", "Bac+3", "Bac+5", "Doctorat"];

export const WORKING_TIME_SUGGESTIONS = [
  "Temps plein - 35h",
  "Temps partiel",
  "Hybride - 2 j télétravail",
  "Rythme alternance",
];

export const DESCRIPTION_TEMPLATE = `Vos missions
-
-

Profil recherché
-
-

Ce que nous offrons
- `;

export const emptyOfferForm = (): OfferFormState => ({
  title: "",
  description: "",
  image: "",
  contract_type: "CDI",
  city: "",
  zipcode: "",
  sector: "",
  working_time: "",
  salary_min: "",
  salary_max: "",
  level: [],
  isAvailable: true,
  company_name: "",
});

// La colonne JSON `level` peut revenir parsée ou en chaîne selon le driver.
const parseLevel = (level: RecruiterOffer["level"] | string): string[] => {
  if (Array.isArray(level)) return level;
  if (typeof level !== "string") return [];
  try {
    const parsed = JSON.parse(level);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const toOfferForm = (offer: RecruiterOffer): OfferFormState => ({
  title: offer.title,
  description: offer.description ?? "",
  image: offer.image ?? "",
  contract_type: offer.contract_type,
  city: offer.city ?? "",
  zipcode: offer.zipcode ?? "",
  sector: offer.sector ?? "",
  working_time: offer.working_time ?? "",
  salary_min: offer.salary_min?.toString() ?? "",
  salary_max: offer.salary_max?.toString() ?? "",
  level: parseLevel(offer.level),
  isAvailable: offer.isAvailable,
  company_name: "",
});

const toNumberOrNull = (value: string) =>
  value.trim() === "" ? null : Number(value);

export const toOfferPayload = (
  form: OfferFormState,
  { withCompany }: { withCompany: boolean },
): OfferFormPayload => ({
  title: form.title.trim(),
  description: form.description.trim(),
  image: form.image || null,
  contract_type: form.contract_type,
  city: form.city.trim(),
  zipcode: form.zipcode.trim(),
  sector: form.sector.trim(),
  working_time: form.working_time.trim(),
  salary_min: toNumberOrNull(form.salary_min),
  salary_max: toNumberOrNull(form.salary_max),
  level: form.level,
  isAvailable: form.isAvailable,
  ...(withCompany && { company_name: form.company_name.trim() }),
});

export const validateOfferForm = (
  form: OfferFormState,
  { requireCompany }: { requireCompany: boolean },
): OfferFormErrors => {
  const errors: OfferFormErrors = {};
  const salaryMin = toNumberOrNull(form.salary_min);
  const salaryMax = toNumberOrNull(form.salary_max);

  if (!form.title.trim()) errors.title = "L'intitulé du poste est obligatoire.";
  if (requireCompany && !form.company_name.trim()) {
    errors.company_name = "Indiquez le nom de votre entreprise.";
  }
  if (salaryMin !== null && salaryMin < 0) {
    errors.salary_min = "Le salaire ne peut pas être négatif.";
  }
  if (salaryMin !== null && salaryMax !== null && salaryMin > salaryMax) {
    errors.salary_max = "Le maximum doit être supérieur ou égal au minimum.";
  }
  return errors;
};

export const isSameOfferForm = (a: OfferFormState, b: OfferFormState) =>
  (Object.keys(a) as (keyof OfferFormState)[]).every((key) =>
    Array.isArray(a[key])
      ? (a[key] as string[]).join() === (b[key] as string[]).join()
      : a[key] === b[key],
  );

/** Critères affichés dans la jauge « Qualité de l'annonce ». */
export const getOfferChecklist = (form: OfferFormState) => [
  { label: "Intitulé du poste", done: !!form.title.trim() },
  { label: "Localisation", done: !!form.city.trim() },
  {
    label: "Rémunération",
    done: !!form.salary_min.trim() || !!form.salary_max.trim(),
  },
  { label: "Temps de travail", done: !!form.working_time.trim() },
  { label: "Niveau d'études", done: form.level.length > 0 },
  {
    label: `Description (${DESCRIPTION_MIN_LENGTH} caractères min.)`,
    done: form.description.trim().length >= DESCRIPTION_MIN_LENGTH,
  },
];
