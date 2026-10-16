import {
  CONTRACT_TYPE_LABELS,
  formatDateTime,
  formatSalaryRange,
} from "@/lib/formatters";
import type { ReactNode } from "react";
import type { RecruiterOffer } from "../../../../types";

/** Fiche récapitulative des champs de l'annonce */
export function OfferDetailsCard({ offer }: { offer: RecruiterOffer }) {
  return (
    <dl className="h-fit space-y-2.5 rounded-xl border border-slate-200 p-4 text-sm">
      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Informations
      </p>
      <InfoRow label="Référence">#{offer.id}</InfoRow>
      <InfoRow label="Contrat">
        {CONTRACT_TYPE_LABELS[offer.contract_type]}
      </InfoRow>
      <InfoRow label="Salaire">
        {formatSalaryRange(offer.salary_min, offer.salary_max)}
      </InfoRow>
      <InfoRow label="Secteur">{offer.sector || "—"}</InfoRow>
      <InfoRow label="Code postal">{offer.zipcode || "—"}</InfoRow>
      <InfoRow label="Publication">{formatDateTime(offer.created_at)}</InfoRow>
    </dl>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-right font-medium text-slate-900">{children}</dd>
    </div>
  );
}
