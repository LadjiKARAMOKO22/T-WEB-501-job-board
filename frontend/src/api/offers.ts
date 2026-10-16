import api from "./axiosClient";
import { mockOffers } from "../data/mockOffers";
import { getMediaUrl } from "../lib/media";
import type {
  OfferRow,
  Offer,
  OfferFilters,
  GetOffersResult,
  ApplicationPayload,
} from "../types";

// Convertit une ligne SQL (offer + structure) en objet utilisé par le front
export function normalizeOffer(row: OfferRow): Offer {
  return {
    id: row.id ?? row.offer_id ?? 0,
    title: row.title,
    company:
      row.company_name ?? row.structure_name ?? row.company ?? "Entreprise",
    image: getMediaUrl(row.image),
    logo: getMediaUrl(row.logo),
    city: row.city,
    contractType: row.contract_type ?? row.contractType ?? "CDI", // CDI | CDD | ALT | STAGE
    salary: row.salary ?? "",
    shortDescription:
      row.short_description ??
      row.shortDescription ??
      (row.description || "").slice(0, 140) + "…",
    description: row.description,
    workingTime: row.working_time ?? row.workingTime ?? "",
    createdAt: row.created_at ?? row.createdAt ?? "",
  };
}

// GET /api/offers -> liste des annonces
export async function getOffers(
  params: OfferFilters = {},
): Promise<GetOffersResult> {
  try {
    const { data } = await api.get("/offers", { params });
    return { offers: data.map(normalizeOffer), fromApi: true };
  } catch {
    return { offers: filterMock(params), fromApi: false }; // mode démo
  }
}

// GET /api/offers/:id -> détail ("En savoir plus")
export async function getOfferById(
  id: string | number,
): Promise<Offer | null> {
  // null (et non undefined) : TanStack Query refuse une donnée undefined
  try {
    const { data } = await api.get(`/offers/${id}`);
    return normalizeOffer(data);
  } catch {
    return (mockOffers.find((o) => o.id === Number(id)) as Offer) ?? null;
  }
}

// POST /api/applications -> enregistre une candidature
export async function applyToOffer(payload: ApplicationPayload) {
  const { data } = await api.post("/applications", payload);
  return data;
}

// Filtre les offres de démo
function filterMock({
  q = "",
  city = "",
  contract = "",
}: OfferFilters): Offer[] {
  const s = (v: string) => (v || "").toLowerCase();
  return (mockOffers as Offer[]).filter(
    (o) =>
      (!q || s(o.title + o.company + o.description).includes(s(q))) &&
      (!city || s(o.city).includes(s(city))) &&
      (!contract || o.contractType === contract),
  );
}
