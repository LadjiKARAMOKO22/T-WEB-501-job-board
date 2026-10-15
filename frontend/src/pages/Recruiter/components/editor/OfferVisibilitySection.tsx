import { FormSection } from "./formControls";

interface OfferVisibilitySectionProps {
  isAvailable: boolean;
  isEdit: boolean;
  onChange: (isAvailable: boolean) => void;
}

export function OfferVisibilitySection({
  isAvailable,
  isEdit,
  onChange,
}: OfferVisibilitySectionProps) {
  return (
    <FormSection title="Visibilité">
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition-colors hover:bg-slate-50 has-checked:border-emerald-200 has-checked:bg-emerald-50/50">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-emerald-600"
        />
        <span>
          <span className="block text-sm font-medium text-slate-900">
            {isEdit
              ? "Offre ouverte aux candidatures"
              : "Publier immédiatement"}
          </span>
          <span className="block text-xs text-slate-500">
            Décochez pour garder l'annonce fermée : elle n'apparaît pas dans les
            résultats et vous pourrez l'ouvrir plus tard.
          </span>
        </span>
      </label>
    </FormSection>
  );
}
