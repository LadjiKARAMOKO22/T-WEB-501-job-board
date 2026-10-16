import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { ArrowUpDown, Search, SearchX } from "lucide-react";
import type { RecruiterOffer } from "../../../../types";
import {
  SORT_LABELS,
  STATUS_FILTERS,
  type OfferSort,
  type OfferStatusFilter,
} from "./offerListFilters";
import { OfferListItem } from "./OfferListItem";

interface RecruiterOfferListProps {
  offers: RecruiterOffer[];
  counts: Record<OfferStatusFilter, number>;
  selectedId?: number;
  onSelect: (id: number) => void;
  status: OfferStatusFilter;
  onStatusChange: (status: OfferStatusFilter) => void;
  search: string;
  onSearchChange: (search: string) => void;
  sort: OfferSort;
  onSortChange: (sort: OfferSort) => void;
  onResetFilters: () => void;
}

export function RecruiterOfferList({
  offers,
  counts,
  selectedId,
  onSelect,
  status,
  onStatusChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
  onResetFilters,
}: RecruiterOfferListProps) {
  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={search}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
            onSearchChange(event.target.value)
          }
          placeholder="Rechercher une annonce, une ville…"
          aria-label="Rechercher une annonce"
          className="h-9 bg-white pl-9"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <div
          role="group"
          aria-label="Filtrer par statut"
          className="flex rounded-lg border border-slate-200 bg-white p-0.5"
        >
          {STATUS_FILTERS.map((filter) => {
            const isActive = status === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onStatusChange(filter.value)}
                className={cn(
                  "flex cursor-pointer items-center gap-1 rounded-md px-2.5 py-1 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100",
                )}
              >
                {filter.label}
                <span
                  className={cn(
                    "text-xs",
                    isActive ? "text-white/70" : "text-slate-400",
                  )}
                >
                  {counts[filter.value]}
                </span>
              </button>
            );
          })}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                className="h-9 w-9 bg-white"
                aria-label={`Trier : ${SORT_LABELS[sort]}`}
                title={`Trier : ${SORT_LABELS[sort]}`}
              >
                <ArrowUpDown className="h-4 w-4 text-slate-500" />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuRadioGroup
              value={sort}
              onValueChange={(value: OfferSort) => onSortChange(value)}
            >
              {(Object.keys(SORT_LABELS) as OfferSort[]).map((option) => (
                <DropdownMenuRadioItem key={option} value={option}>
                  {SORT_LABELS[option]}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {offers.length > 0 ? (
        <ul className="-mx-1 min-h-0 space-y-2 overflow-y-auto px-1 py-1">
          {offers.map((offer) => (
            <li key={offer.id}>
              <OfferListItem
                offer={offer}
                isSelected={offer.id === selectedId}
                onSelect={() => onSelect(offer.id)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          <SearchX className="h-6 w-6 text-slate-400" />
          Aucune annonce ne correspond à vos critères.
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
          >
            Réinitialiser les filtres
          </Button>
        </div>
      )}
    </div>
  );
}
