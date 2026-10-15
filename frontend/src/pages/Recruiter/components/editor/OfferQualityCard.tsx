import { cn } from "cn";
import { Check } from "lucide-react";
import { getOfferChecklist, type OfferFormState } from "../offerForm";

/** Jauge de complétude de l'annonce + critères restants */
export function OfferQualityCard({ form }: { form: OfferFormState }) {
  const checklist = getOfferChecklist(form);
  const completion = Math.round(
    (checklist.filter((item) => item.done).length / checklist.length) * 100,
  );
  const isComplete = completion === 100;

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-900">Qualité de l'annonce</span>
        <span
          className={cn(
            "font-semibold",
            isComplete ? "text-emerald-600" : "text-slate-500",
          )}
        >
          {completion}%
        </span>
      </div>

      <div
        className="h-1.5 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-valuenow={completion}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Qualité de l'annonce"
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            isComplete ? "bg-emerald-500" : "bg-brand",
          )}
          style={{ width: `${completion}%` }}
        />
      </div>

      <ul className="space-y-1.5 text-sm">
        {checklist.map((item) => (
          <li
            key={item.label}
            className={cn(
              "flex items-center gap-2",
              item.done ? "text-slate-700" : "text-slate-400",
            )}
          >
            <span
              className={cn(
                "grid h-4 w-4 shrink-0 place-items-center rounded-full",
                item.done
                  ? "bg-emerald-500 text-white"
                  : "border border-slate-300",
              )}
            >
              {item.done && <Check className="h-2.5 w-2.5" />}
            </span>
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
