import { Input } from "@/components/ui/input";
import { WORKING_TIME_SUGGESTIONS } from "../offerForm";
import { Chip, Field, FormSection } from "./formControls";
import type { OfferSectionProps } from "./useOfferEditorForm";

export function OfferConditionsSection({
  form,
  errors,
  onChange,
  onUpdate,
}: OfferSectionProps) {
  return (
    <FormSection title="Lieu et conditions">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_140px]">
        <Field label="Ville" htmlFor="offer-city">
          <Input
            id="offer-city"
            name="city"
            value={form.city}
            onChange={onChange}
            placeholder="Ex : Paris (75)"
          />
        </Field>
        <Field label="Code postal" htmlFor="offer-zipcode">
          <Input
            id="offer-zipcode"
            name="zipcode"
            value={form.zipcode}
            onChange={onChange}
            inputMode="numeric"
            maxLength={10}
            placeholder="75002"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Secteur" htmlFor="offer-sector">
          <Input
            id="offer-sector"
            name="sector"
            value={form.sector}
            onChange={onChange}
            placeholder="Ex : Développement, Cloud…"
          />
        </Field>
        <Field label="Temps de travail" htmlFor="offer-working-time">
          <Input
            id="offer-working-time"
            name="working_time"
            value={form.working_time}
            onChange={onChange}
            placeholder="Ex : 35h - hybride"
          />
        </Field>
      </div>
      <div className="-mt-2 flex flex-wrap gap-1.5">
        {WORKING_TIME_SUGGESTIONS.map((suggestion) => (
          <Chip
            key={suggestion}
            active={form.working_time === suggestion}
            onClick={() => onUpdate("working_time", suggestion)}
          >
            {suggestion}
          </Chip>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Salaire minimum (€)"
          htmlFor="offer-salary-min"
          error={errors.salary_min}
        >
          <Input
            id="offer-salary-min"
            name="salary_min"
            type="number"
            min="0"
            step="100"
            value={form.salary_min}
            onChange={onChange}
            placeholder="Ex : 38000"
            aria-invalid={!!errors.salary_min || undefined}
          />
        </Field>
        <Field
          label="Salaire maximum (€)"
          htmlFor="offer-salary-max"
          error={errors.salary_max}
        >
          <Input
            id="offer-salary-max"
            name="salary_max"
            type="number"
            min="0"
            step="100"
            value={form.salary_max}
            onChange={onChange}
            placeholder="Ex : 45000"
            aria-invalid={!!errors.salary_max || undefined}
          />
        </Field>
      </div>
      <p className="-mt-2 text-xs text-slate-500">
        Brut annuel pour un CDI/CDD, mensuel pour une alternance ou un stage.
        Les annonces avec salaire reçoivent plus de candidatures.
      </p>
    </FormSection>
  );
}
