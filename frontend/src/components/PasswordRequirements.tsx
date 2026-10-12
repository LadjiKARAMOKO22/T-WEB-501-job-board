import { Check, X, ShieldAlert, ShieldCheck } from "lucide-react";
import { checkPasswordRequirements } from "../lib/passwordValidation";

interface PasswordRequirementsProps {
  password: string;
  showWhenEmpty?: boolean;
}

export function PasswordRequirements({
  password,
  showWhenEmpty = false,
}: PasswordRequirementsProps) {
  const { isValid, requirements } = checkPasswordRequirements(password);

  if (!showWhenEmpty && !password) {
    return null;
  }

  const metCount = requirements.filter((r) => r.met).length;

  // Strength label & color
  let strengthLabel = "Très faible";
  let strengthColor = "bg-red-500";
  let badgeColor = "text-red-700 bg-red-50 border-red-200";

  if (metCount === 5) {
    strengthLabel = "Fort & Valide";
    strengthColor = "bg-emerald-500";
    badgeColor = "text-emerald-700 bg-emerald-50 border-emerald-200";
  } else if (metCount >= 4) {
    strengthLabel = "Bon";
    strengthColor = "bg-amber-500";
    badgeColor = "text-amber-700 bg-amber-50 border-amber-200";
  } else if (metCount >= 2) {
    strengthLabel = "Moyen";
    strengthColor = "bg-orange-500";
    badgeColor = "text-orange-700 bg-orange-50 border-orange-200";
  }

  return (
    <div
      className={`rounded-lg border p-3.5 text-xs transition-all duration-200 ${
        isValid
          ? "border-emerald-200 bg-emerald-50/50"
          : "border-slate-200 bg-slate-50/80"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 font-medium text-slate-700">
          {isValid ? (
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          ) : (
            <ShieldAlert className="w-4 h-4 text-slate-500" />
          )}
          <span>Critères de sécurité requis</span>
        </div>
        {password && (
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${badgeColor}`}
          >
            {strengthLabel}
          </span>
        )}
      </div>

      {/* Progress bar */}
      {password && (
        <div className="w-full bg-slate-200 rounded-full h-1.5 mb-2.5 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${strengthColor}`}
            style={{ width: `${(metCount / 5) * 100}%` }}
          />
        </div>
      )}

      {/* Checklist */}
      <ul className="space-y-1.5">
        {requirements.map((req) => (
          <li
            key={req.id}
            className={`flex items-center gap-2 transition-colors ${
              req.met ? "text-emerald-700 font-medium" : "text-slate-500"
            }`}
          >
            <span
              className={`flex items-center justify-center w-4 h-4 rounded-full text-[10px] shrink-0 ${
                req.met
                  ? "bg-emerald-100 text-emerald-700 font-bold"
                  : "bg-slate-200 text-slate-400"
              }`}
            >
              {req.met ? (
                <Check className="w-2.5 h-2.5" />
              ) : (
                <X className="w-2.5 h-2.5" />
              )}
            </span>
            <span>{req.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
