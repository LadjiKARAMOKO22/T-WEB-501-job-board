import { Input } from "@/components/ui/input";
import { CONTRACT_TYPE_LABELS } from "@/lib/formatters";
import { Building2 } from "lucide-react";
import type { ContractType } from "../../../../types";
import { TITLE_MAX_LENGTH } from "../offerForm";
import { Field, FormSection } from "./formControls";
import type { OfferSectionProps } from "./useOfferEditorForm";

const CONTRACT_HINTS: Record<ContractType, string> = {
  CDI: "Durée indéterminée",
  CDD: "Durée déterminée",
  ALT: "École + entreprise",
  STAGE: "Convention de stage",
};

interface OfferEssentialsSectionProps extends OfferSectionProps {
  /** Saisie du nom d'entreprise (premier dépôt d'un recruteur sans entreprise) */
  requireCompany: boolean;
  companyName: string;
}

export function OfferEssentialsSection({
  form,
  errors,
  onChange,
  onUpdate,
  requireCompany,
  companyName,
}: OfferEssentialsSectionProps) {
  return (
    <FormSection title="L'essentiel">
      <Field
        label="Intitulé du poste"
        htmlFor="offer-title"
        required
        error={errors.title}
        hint={`${form.title.length}/${TITLE_MAX_LENGTH}`}
      >
        <Input
          id="offer-title"
          name="title"
          value={form.title}
          onChange={onChange}
          maxLength={TITLE_MAX_LENGTH}
          placeholder="Ex : Développeur Full-Stack React / Node"
          aria-invalid={!!errors.title || undefined}
          autoFocus
        />
      </Field>

      <fieldset className="space-y-1.5">
        <legend className="mb-1.5 text-sm font-medium text-slate-700">
          Type de contrat<span className="ml-0.5 text-red-500">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(Object.keys(CONTRACT_TYPE_LABELS) as ContractType[]).map((type) => (
            <label key={type} className="cursor-pointer">
              <input
                type="radio"
                name="contract_type"
                value={type}
                checked={form.contract_type === type}
                onChange={() => onUpdate("contract_type", type)}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col rounded-xl border border-slate-200 bg-white px-3 py-2.5 transition-colors peer-checked:border-brand peer-checked:bg-brand-light peer-checked:ring-1 peer-checked:ring-brand peer-focus-visible:ring-3 peer-focus-visible:ring-brand/30 hover:border-slate-300">
                <span className="text-sm font-semibold text-slate-900">
                  {CONTRACT_TYPE_LABELS[type]}
                </span>
                <span className="text-xs text-slate-500">
                  {CONTRACT_HINTS[type]}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {requireCompany ? (
        <Field
          label="Entreprise"
          htmlFor="offer-company"
          required
          error={errors.company_name}
          hint="Créée une seule fois, réutilisée pour vos prochaines offres"
        >
          <Input
            id="offer-company"
            name="company_name"
            value={form.company_name}
            onChange={onChange}
            placeholder="Ex : Bricks Studio"
            aria-invalid={!!errors.company_name || undefined}
          />
        </Field>
      ) : (
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
          <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
          Publiée au nom de
          <span className="font-semibold text-slate-900">{companyName}</span>
        </div>
      )}
    </FormSection>
  );
}
