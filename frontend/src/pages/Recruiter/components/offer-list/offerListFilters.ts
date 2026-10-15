import type { RecruiterOffer } from "../../../../types";

export type OfferStatusFilter = "ALL" | "OPEN" | "CLOSED";
export type OfferSort = "recent" | "pending" | "applications";

export const STATUS_FILTERS: { value: OfferStatusFilter; label: string }[] = [
  { value: "ALL", label: "Toutes" },
  { value: "OPEN", label: "Ouvertes" },
  { value: "CLOSED", label: "Fermées" },
];

export const SORT_LABELS: Record<OfferSort, string> = {
  recent: "Plus récentes",
  pending: "À traiter d'abord",
  applications: "Plus de candidatures",
};

const byRecent = (a: RecruiterOffer, b: RecruiterOffer) =>
  new Date(b.created_at).getTime() - new Date(a.created_at).getTime();

const SORTERS: Record<
  OfferSort,
  (a: RecruiterOffer, b: RecruiterOffer) => number
> = {
  recent: byRecent,
  pending: (a, b) => b.pending_count - a.pending_count || byRecent(a, b),
  applications: (a, b) =>
    b.applications_count - a.applications_count || byRecent(a, b),
};

/** Filtre (statut + recherche plein texte) puis trie les annonces du recruteur. */
export function filterOffers(
  offers: RecruiterOffer[],
  {
    status,
    search,
    sort,
  }: { status: OfferStatusFilter; search: string; sort: OfferSort },
) {
  const searchValue = search.trim().toLowerCase();
  return offers
    .filter((offer) => {
      if (status === "OPEN" && !offer.isAvailable) return false;
      if (status === "CLOSED" && offer.isAvailable) return false;
      if (!searchValue) return true;
      return [offer.title, offer.city, offer.sector, offer.company_name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    })
    .sort(SORTERS[sort]);
}

/** Nombre d'annonces par statut (affiché dans le filtre). */
export function countOffersByStatus(
  offers: RecruiterOffer[],
): Record<OfferStatusFilter, number> {
  const open = offers.filter((offer) => offer.isAvailable).length;
  return { ALL: offers.length, OPEN: open, CLOSED: offers.length - open };
}
