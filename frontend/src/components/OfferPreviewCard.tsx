import { useState } from "react";
import { Heart } from "lucide-react";
import type { Offer, ContractType } from "../types";

const contractLabel: Record<ContractType, string> = {
  CDI: "CDI",
  CDD: "CDD",
  ALT: "Alternance",
  STAGE: "Stage",
};

// L'API renvoie "1 400 €" sans unité : annuel pour un CDI, mensuel sinon
function formatSalary(offer: Offer) {
  if (!offer.salary || offer.salary.includes("/")) return offer.salary;
  return `${offer.salary} / ${offer.contractType === "CDI" ? "an" : "mois"}`;
}

interface OfferPreviewCardProps {
  offer: Offer;
  onView: () => void;
}

// Carte "vitrine" du carrousel : bandeau image, titre, entreprise, badges, "Voir l'offre"
export default function OfferPreviewCard({
  offer,
  onView,
}: OfferPreviewCardProps) {
  const [saved, setSaved] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const salary = formatSalary(offer);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-md border border-slate-200 bg-white">
      {/* Bandeau : photo + logo + favori */}
      <div className="relative h-16 bg-gradient-to-r from-brand-light to-slate-200">
        {offer.image && !imageError && (
          <img
            src={offer.image}
            alt=""
            onError={() => setImageError(true)}
            className="h-full w-full object-cover"
          />
        )}

        <div className="absolute left-4 top-3 flex h-10 max-w-[45%] items-center rounded bg-white px-3 shadow-sm">
          {offer.logo && !logoError ? (
            <img
              src={offer.logo}
              alt={offer.company}
              onError={() => setLogoError(true)}
              className="max-h-7 object-contain"
            />
          ) : (
            <span className="truncate text-sm font-bold text-slate-800">
              {offer.company}
            </span>
          )}
        </div>

        <button
          onClick={() => setSaved(!saved)}
          aria-label="Sauvegarder"
          className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm"
        >
          <Heart
            size={14}
            className={saved ? "fill-red-500 text-red-500" : "text-slate-700"}
          />
        </button>
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg text-slate-900">{offer.title}</h3>
        <p className="text-sm text-slate-700">{offer.company}</p>

        <div className="mb-10 mt-5 flex flex-wrap gap-2 text-xs text-slate-800">
          {offer.city && (
            <span className="rounded bg-slate-100 px-2 py-1">{offer.city}</span>
          )}
          <span className="rounded bg-slate-100 px-2 py-1">
            {contractLabel[offer.contractType] ?? offer.contractType}
          </span>
          {salary && (
            <span className="rounded bg-slate-100 px-2 py-1 font-bold">
              {salary}
            </span>
          )}
        </div>

        {/* mt-auto : le bouton reste en bas, aligné sur toutes les cartes */}
        <button
          onClick={onView}
          className="mt-auto self-start rounded-full border border-slate-800 px-4 py-1.5 text-sm text-slate-900 hover:bg-slate-100"
        >
          Voir l'offre
        </button>
      </div>
    </article>
  );
}
