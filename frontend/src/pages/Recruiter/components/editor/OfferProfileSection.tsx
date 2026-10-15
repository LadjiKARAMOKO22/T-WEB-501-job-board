import { Check, FileText } from "lucide-react";
import { DESCRIPTION_TEMPLATE, LEVEL_OPTIONS } from "../offerForm";
import { Chip, Field, FormSection, Textarea } from "./formControls";
import type { OfferSectionProps } from "./useOfferEditorForm";

interface OfferProfileSectionProps extends OfferSectionProps {
  onToggleLevel: (level: string) => void;
}

export function OfferProfileSection({
  form,
  onChange,
  onUpdate,
  onToggleLevel,
}: OfferProfileSectionProps) {
  return (
    <FormSection title="Profil recherché">
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">
          Niveau d'études
        </legend>
        <div className="flex flex-wrap gap-1.5">
          {LEVEL_OPTIONS.map((level) => {
            const isSelected = form.level.includes(level);
            return (
              <Chip
                key={level}
                active={isSelected}
                aria-pressed={isSelected}
                onClick={() => onToggleLevel(level)}
              >
                {isSelected && <Check className="h-3 w-3" />}
                {level}
              </Chip>
            );
          })}
        </div>
      </fieldset>

      <Field
        label="Description du poste"
        htmlFor="offer-description"
        hint={`${form.description.trim().length} caractères`}
        action={
          !form.description.trim() && (
            <button
              type="button"
              onClick={() => onUpdate("description", DESCRIPTION_TEMPLATE)}
              className="flex cursor-pointer items-center gap-1 text-xs font-medium text-brand hover:underline"
            >
              <FileText className="h-3.5 w-3.5" />
              Utiliser un modèle
            </button>
          )
        }
      >
        <Textarea
          id="offer-description"
          name="description"
          value={form.description}
          onChange={onChange}
          rows={10}
          placeholder="Missions, environnement technique, profil recherché, avantages…"
          className="min-h-40"
        />
      </Field>
    </FormSection>
  );
}
