import { Badge } from "@/components/ui/badge";
import {
  CONTRACT_TYPE_LABELS,
  contractTypeClass,
  formatDate,
} from "@/lib/formatters";
import { cn } from "cn";
import { MapPin, Users } from "lucide-react";
import type { RecruiterOffer } from "../../../../types";

interface OfferListItemProps {
  offer: RecruiterOffer;
  isSelected: boolean;
  onSelect: () => void;
}

export function OfferListItem({
  offer,
  isSelected,
  onSelect,
}: OfferListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isSelected || undefined}
      className={cn(
        "w-full cursor-pointer space-y-2 rounded-xl border bg-white p-3.5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-brand/30",
        isSelected
          ? "border-brand shadow-sm ring-1 ring-brand"
          : "border-slate-200 hover:border-slate-300 hover:shadow-sm",
        !offer.isAvailable && !isSelected && "bg-slate-50/80",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p
          className={cn(
            "line-clamp-2 font-semibold",
            offer.isAvailable ? "text-slate-900" : "text-slate-500",
          )}
        >
          {offer.title}
        </p>
        <span
          className={cn(
            "mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-medium",
            offer.isAvailable ? "text-emerald-700" : "text-slate-500",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              offer.isAvailable ? "bg-emerald-500" : "bg-slate-400",
            )}
          />
          {offer.isAvailable ? "Ouverte" : "Fermée"}
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
        <Badge
          variant="secondary"
          className={contractTypeClass[offer.contract_type]}
        >
          {CONTRACT_TYPE_LABELS[offer.contract_type]}
        </Badge>
        <span className="flex min-w-0 items-center gap-1">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{offer.city || "Lieu non renseigné"}</span>
        </span>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-2">
          <span className="flex items-center gap-1 font-medium text-slate-700">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {offer.applications_count} candidat
            {offer.applications_count > 1 ? "s" : ""}
          </span>
          {offer.pending_count > 0 && (
            <span className="rounded-full bg-amber-100 px-1.5 font-medium text-amber-700">
              {offer.pending_count} à traiter
            </span>
          )}
        </span>
        <span className="text-slate-400">{formatDate(offer.created_at)}</span>
      </div>
    </button>
  );
}
