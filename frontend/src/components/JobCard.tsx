import { useState } from "react";
import {
  MapPin,
  Euro,
  Clock,
  Building2,
  ChevronDown,
  ChevronUp,
  Heart,
  Loader2,
} from "lucide-react";
import { getOfferById } from "../api/offers";
import ApplyForm from "./ApplyForm";
import type { Offer, ContractType } from "../types";

// Couleur du badge selon le type de contrat (valeurs de la colonne contract_type)
const contractStyle: Record<ContractType, string> = {
  CDI: "bg-emerald-100 text-emerald-700",
  CDD: "bg-sky-100 text-sky-700",
  ALT: "bg-violet-100 text-violet-700",
  STAGE: "bg-amber-100 text-amber-700",
};
const contractLabel: Record<ContractType, string> = {
  CDI: "CDI",
  CDD: "CDD",
  ALT: "Alternance",
  STAGE: "Stage",
};

interface JobCardProps {
  offer: Offer;
}

export default function JobCard({ offer }: JobCardProps) {
  const [panel, setPanel] = useState<"details" | "apply" | null>(null);
  const [details, setDetails] = useState<Offer | null>(null); // détail complet récupéré depuis l'API
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false); // cœur "favori"

  // "En savoir plus" : détail récupéré via l'API, sans recharger la page et sans popup
  const toggleDetails = async () => {
    if (panel === "details") return setPanel(null); // 2e clic = on referme
    setPanel("details");
    if (!details) {
      setLoading(true);
      const result = await getOfferById(offer.id);
      setDetails(result ?? null);
      setLoading(false);
    }
  };

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-brand/40 hover:shadow-md">
      <div className="flex gap-4">
        {/* Logo de l'entreprise (ou sa première lettre) */}
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-light text-xl font-bold text-brand">
          {offer.logo ? (
            <img
              src={offer.logo}
              alt={offer.company}
              className="h-full w-full object-cover"
            />
          ) : (
            offer.company?.[0]
          )}
        </div>

        <div className="min-w-0 flex-1">
          {/* Titre + entreprise + favori */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {offer.title}
              </h3>
              <p className="flex items-center gap-1 text-sm text-slate-500">
                <Building2 size={14} /> {offer.company}
              </p>
            </div>
            <button
              onClick={() => setSaved(!saved)}
              aria-label="Sauvegarder"
              className="rounded-full p-2 hover:bg-slate-100"
            >
              <Heart
                size={20}
                className={
                  saved ? "fill-red-500 text-red-500" : "text-slate-400"
                }
              />
            </button>
          </div>

          {/* Badges : contrat, ville, salaire */}
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span
              className={`rounded-full px-3 py-1 font-semibold ${contractStyle[offer.contractType] ?? "bg-slate-100"}`}
            >
              {contractLabel[offer.contractType] ?? offer.contractType}
            </span>
            {offer.city && (
              <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                <MapPin size={14} />
                {offer.city}
              </span>
            )}
            {offer.salary && (
              <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                <Euro size={14} />
                {offer.salary}
              </span>
            )}
          </div>

          {/* Courte description */}
          <p className="mt-3 text-slate-600">{offer.shortDescription}</p>

          {/* Les 2 boutons demandés par le sujet */}
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={toggleDetails}
              className="flex items-center gap-1 rounded-full border border-brand px-5 py-2 text-sm font-semibold text-brand hover:bg-brand-light"
            >
              En savoir plus{" "}
              {panel === "details" ? (
                <ChevronUp size={16} />
              ) : (
                <ChevronDown size={16} />
              )}
            </button>
            <button
              onClick={() => setPanel(panel === "apply" ? null : "apply")}
              className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
            >
              Postuler
            </button>
          </div>
        </div>
      </div>

      {/* bouton "En savoir plus" */}
      {panel === "details" && (
        <div className="mt-5 border-t border-slate-100 pt-5">
          {loading || !details ? (
            <p className="flex items-center gap-2 text-slate-500">
              <Loader2 className="animate-spin" size={18} /> Chargement…
            </p>
          ) : (
            <div className="space-y-3">
              <h4 className="font-bold text-slate-900">Description du poste</h4>
              <p className="whitespace-pre-line text-slate-600">
                {details.description}
              </p>
              <ul className="grid gap-2 text-sm text-slate-700 sm:grid-cols-3">
                <li className="flex items-center gap-2">
                  <MapPin size={16} className="text-brand" /> {details.city}
                </li>
                <li className="flex items-center gap-2">
                  <Euro size={16} className="text-brand" />{" "}
                  {details.salary ?? "Non précisé"}
                </li>
                <li className="flex items-center gap-2">
                  <Clock size={16} className="text-brand" />{" "}
                  {details.workingTime ?? "Non précisé"}
                </li>
              </ul>
            </div>
          )}
        </div>
      )}

      {/*  bouton Zone "Postuler" */}
      {panel === "apply" && (
        <div className="mt-5 border-t border-slate-100 pt-5">
          <h4 className="mb-3 font-bold text-slate-900">
            Postuler à « {offer.title} »
          </h4>
          <ApplyForm offerId={offer.id} onCancel={() => setPanel(null)} />
        </div>
      )}
    </article>
  );
}
