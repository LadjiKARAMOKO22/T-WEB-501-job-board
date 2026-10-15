import {
  contractTypePublicClass,
  formatContractType,
  formatSalaryRange,
} from "@/lib/formatters";
import { Building2, Clock, EyeOff, GraduationCap, MapPin } from "lucide-react";
import { useState } from "react";
import type { OfferFormState } from "./offerForm";

interface RecruiterOfferPreviewProps {
  form: OfferFormState;
  companyName: string;
  logo?: string | null;
}

/**
 * Aperçu de l'annonce telle qu'elle apparaît aux candidats
 * (reprend le style de la JobCard publique).
 */
export function RecruiterOfferPreview({
  form,
  companyName,
  logo,
}: RecruiterOfferPreviewProps) {
  const salary = formatSalaryRange(
    form.salary_min ? Number(form.salary_min) : null,
    form.salary_max ? Number(form.salary_max) : null,
    "",
  );
  const location = [form.city.trim(), form.zipcode.trim()]
    .filter(Boolean)
    .join(" · ");
  const company = companyName.trim() || "Votre entreprise";
  // Repli sur l'initiale si le logo est introuvable
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {!form.isAvailable && (
        <p className="-mx-5 -mt-5 mb-4 flex items-center gap-1.5 bg-slate-100 px-5 py-2 text-xs font-medium text-slate-600">
          <EyeOff className="h-3.5 w-3.5" />
          Annonce fermée : invisible pour les candidats
        </p>
      )}

      <div className="flex gap-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-light text-lg font-bold text-brand">
          {logo && !logoFailed ? (
            <img
              src={logo}
              alt={company}
              onError={() => setLogoFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : companyName.trim() ? (
            company[0].toUpperCase()
          ) : (
            <Building2 size={20} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className={
              form.title.trim()
                ? "text-lg leading-snug font-bold break-words text-slate-900"
                : "text-lg leading-snug font-bold text-slate-300"
            }
          >
            {form.title.trim() || "Intitulé du poste"}
          </h3>
          <p className="flex items-center gap-1 text-sm text-slate-500">
            <Building2 size={14} /> {company}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        <span
          className={`rounded-full px-3 py-1 font-semibold ${contractTypePublicClass[form.contract_type]}`}
        >
          {formatContractType(form.contract_type)}
        </span>
        {location && (
          <span className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
            <MapPin size={14} />
            {location}
          </span>
        )}
        {salary && (
          <span className="rounded-full bg-slate-100 px-3 py-1">{salary}</span>
        )}
      </div>

      {(form.working_time.trim() || form.level.length > 0) && (
        <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
          {form.working_time.trim() && (
            <li className="flex items-center gap-2">
              <Clock size={15} className="shrink-0 text-brand" />
              {form.working_time}
            </li>
          )}
          {form.level.length > 0 && (
            <li className="flex items-center gap-2">
              <GraduationCap size={15} className="shrink-0 text-brand" />
              {form.level.join(", ")}
            </li>
          )}
        </ul>
      )}

      <div className="mt-4 border-t border-slate-100 pt-4">
        {form.description.trim() ? (
          <p className="text-sm leading-6 break-words whitespace-pre-line text-slate-600">
            {form.description}
          </p>
        ) : (
          <div className="space-y-2" aria-hidden>
            <div className="h-2.5 w-full rounded-full bg-slate-100" />
            <div className="h-2.5 w-11/12 rounded-full bg-slate-100" />
            <div className="h-2.5 w-3/4 rounded-full bg-slate-100" />
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-hidden>
        <span className="rounded-full border border-brand px-4 py-1.5 text-sm font-semibold text-brand">
          En savoir plus
        </span>
        <span className="rounded-full bg-brand px-4 py-1.5 text-sm font-semibold text-white">
          Postuler
        </span>
      </div>
    </article>
  );
}
