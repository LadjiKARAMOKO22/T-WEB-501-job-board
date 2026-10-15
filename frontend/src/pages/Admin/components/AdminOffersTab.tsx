import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CONTRACT_TYPE_LABELS, formatDate } from "@/lib/formatters";
import { cn } from "cn";
import {
  ArrowUpDown,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Inbox,
  MapPin,
  MoreHorizontal,
  Pencil,
  Search,
  SearchX,
  Trash2,
  Users,
} from "lucide-react";
import { useState, type KeyboardEvent, type ReactNode } from "react";
import type {
  AdminOffer,
  AdminOfferUpdatePayload,
  ContractType,
} from "../../../types";
import { AdminOfferDeleteDialog } from "./AdminOfferDeleteDialog";
import {
  AdminOfferDialog,
  type AdminOfferDialogView,
} from "./AdminOfferDialog";
import {
  contractTypeClass,
  countPendingApplications,
  getOwnerName,
} from "./offerFormatters";

const ITEMS_PER_PAGE = 8;

type StatusFilter = "ALL" | "ACTIVE" | "CLOSED";
type ContractFilter = "ALL" | ContractType;
type SortOption = "recent" | "oldest" | "applications";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "Toutes" },
  { value: "ACTIVE", label: "Actives" },
  { value: "CLOSED", label: "Fermées" },
];

const SORT_LABELS: Record<SortOption, string> = {
  recent: "Plus récentes",
  oldest: "Plus anciennes",
  applications: "Plus de candidatures",
};

const sortOffers: Record<SortOption, (a: AdminOffer, b: AdminOffer) => number> =
  {
    recent: (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    oldest: (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    applications: (a, b) => b.applications.length - a.applications.length,
  };

interface AdminOffersTabProps {
  offers: AdminOffer[];
  onUpdateOffer: (id: number, data: AdminOfferUpdatePayload) => Promise<void>;
  onDeleteOffer: (id: number) => Promise<void>;
}

interface OfferDialogState {
  offerId: number | null;
  view: AdminOfferDialogView;
  open: boolean;
  session: number;
}

export function AdminOffersTab({
  offers,
  onUpdateOffer,
  onDeleteOffer,
}: AdminOffersTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [contractFilter, setContractFilter] = useState<ContractFilter>("ALL");
  const [sort, setSort] = useState<SortOption>("recent");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<OfferDialogState>({
    offerId: null,
    view: "overview",
    open: false,
    session: 0,
  });
  const [deleteTarget, setDeleteTarget] = useState<AdminOffer | null>(null);

  // L'offre est relue depuis le cache TanStack pour refléter les mutations.
  const selectedOffer = offers.find((offer) => offer.id === dialog.offerId);

  const openOffer = (offer: AdminOffer, view: AdminOfferDialogView) => {
    setDialog((current) => ({
      offerId: offer.id,
      view,
      open: true,
      session: current.session + 1,
    }));
  };

  const toggleAvailability = async (offer: AdminOffer) => {
    try {
      await onUpdateOffer(offer.id, { isAvailable: !offer.isAvailable });
    } catch (err) {
      console.error(err);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setContractFilter("ALL");
    setPage(1);
  };

  const totalApplications = offers.reduce(
    (total, offer) => total + offer.applications.length,
    0,
  );
  const totalPending = offers.reduce(
    (total, offer) => total + countPendingApplications(offer),
    0,
  );
  const activeCount = offers.filter((offer) => offer.isAvailable).length;

  const searchValue = search.trim().toLowerCase();
  const filteredOffers = offers
    .filter((offer) => {
      if (statusFilter === "ACTIVE" && !offer.isAvailable) return false;
      if (statusFilter === "CLOSED" && offer.isAvailable) return false;
      if (contractFilter !== "ALL" && offer.contract_type !== contractFilter)
        return false;
      if (!searchValue) return true;

      return [
        offer.title,
        offer.company_name,
        offer.owner.firstname,
        offer.owner.lastname,
        offer.owner.email,
        offer.city,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(searchValue);
    })
    .sort(sortOffers[sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOffers.length / ITEMS_PER_PAGE),
  );
  const currentPage = Math.min(page, totalPages);
  const paginatedOffers = filteredOffers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );
  const rangeStart =
    filteredOffers.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const rangeEnd = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredOffers.length,
  );
  const hasActiveFilters =
    !!searchValue || statusFilter !== "ALL" || contractFilter !== "ALL";

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLTableRowElement>,
    offer: AdminOffer,
  ) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openOffer(offer, "overview");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">
          Gestion des offres
        </h2>
        <p className="text-sm text-slate-500">
          Consultez les annonces, leurs auteurs et les candidatures reçues.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard
          icon={<BriefcaseBusiness className="h-4 w-4" />}
          label="Offres publiées"
          value={offers.length}
          className="text-blue-600 bg-blue-50"
        />
        <KpiCard
          icon={<CheckCircle2 className="h-4 w-4" />}
          label="Offres actives"
          value={activeCount}
          className="text-emerald-600 bg-emerald-50"
        />
        <KpiCard
          icon={<Users className="h-4 w-4" />}
          label="Candidatures"
          value={totalApplications}
          className="text-violet-600 bg-violet-50"
        />
        <KpiCard
          icon={<Inbox className="h-4 w-4" />}
          label="À traiter"
          value={totalPending}
          className="text-amber-600 bg-amber-50"
        />
      </div>

      {/* Barre d'outils */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="Rechercher une offre, un auteur, une ville..."
            className="h-9 bg-white pl-9"
            value={search}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filtrer par statut"
            className="flex rounded-lg border border-slate-200 bg-white p-0.5"
          >
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={statusFilter === filter.value}
                onClick={() => {
                  setStatusFilter(filter.value);
                  setPage(1);
                }}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1 text-sm font-medium transition-colors",
                  statusFilter === filter.value
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-100",
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" className="h-9 bg-white">
                  {contractFilter === "ALL"
                    ? "Tous les contrats"
                    : CONTRACT_TYPE_LABELS[contractFilter]}
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuRadioGroup
                value={contractFilter}
                onValueChange={(value: ContractFilter) => {
                  setContractFilter(value);
                  setPage(1);
                }}
              >
                <DropdownMenuRadioItem value="ALL">
                  Tous les contrats
                </DropdownMenuRadioItem>
                {(Object.keys(CONTRACT_TYPE_LABELS) as ContractType[]).map(
                  (type) => (
                    <DropdownMenuRadioItem key={type} value={type}>
                      {CONTRACT_TYPE_LABELS[type]}
                    </DropdownMenuRadioItem>
                  ),
                )}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" className="h-9 bg-white">
                  <ArrowUpDown className="h-4 w-4 text-slate-400" />
                  {SORT_LABELS[sort]}
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuRadioGroup
                value={sort}
                onValueChange={(value: SortOption) => setSort(value)}
              >
                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                  <DropdownMenuRadioItem key={option} value={option}>
                    {SORT_LABELS[option]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Card className="overflow-hidden border-slate-200 p-0 shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="pl-4">Offre</TableHead>
                <TableHead>Contrat</TableHead>
                <TableHead>Auteur</TableHead>
                <TableHead>Candidatures</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Publication</TableHead>
                <TableHead className="pr-4 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOffers.length > 0 ? (
                paginatedOffers.map((offer) => {
                  const pendingCount = countPendingApplications(offer);

                  return (
                    <TableRow
                      key={offer.id}
                      tabIndex={0}
                      onClick={() => openOffer(offer, "overview")}
                      onKeyDown={(event: KeyboardEvent<HTMLTableRowElement>) =>
                        handleRowKeyDown(event, offer)
                      }
                      className="cursor-pointer focus-visible:bg-slate-50 focus-visible:outline-none"
                    >
                      <TableCell className="pl-4">
                        <div className="max-w-72 min-w-52 space-y-0.5">
                          <p className="truncate font-semibold text-slate-900">
                            {offer.title}
                          </p>
                          <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                            {offer.company_name}
                            <span className="text-slate-300">·</span>
                            <MapPin className="h-3 w-3 shrink-0" />
                            {offer.city || "Lieu non renseigné"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={contractTypeClass[offer.contract_type]}
                        >
                          {CONTRACT_TYPE_LABELS[offer.contract_type]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-56 min-w-40">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {getOwnerName(offer)}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {offer.owner.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openOffer(offer, "applications");
                          }}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm hover:bg-slate-100"
                          title="Voir les candidatures"
                        >
                          <span className="flex items-center gap-1 font-medium text-slate-900">
                            <Users className="h-3.5 w-3.5 text-slate-400" />
                            {offer.applications.length}
                          </span>
                          {pendingCount > 0 && (
                            <span className="rounded-full bg-amber-100 px-1.5 text-xs font-medium text-amber-700">
                              {pendingCount} en attente
                            </span>
                          )}
                        </button>
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 text-sm font-medium",
                            offer.isAvailable
                              ? "text-emerald-700"
                              : "text-slate-500",
                          )}
                        >
                          <span
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              offer.isAvailable
                                ? "bg-emerald-500"
                                : "bg-slate-400",
                            )}
                          />
                          {offer.isAvailable ? "Active" : "Fermée"}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-slate-500">
                        {formatDate(offer.created_at)}
                      </TableCell>
                      <TableCell
                        className="pr-4 text-right"
                        onClick={(event: React.MouseEvent) =>
                          event.stopPropagation()
                        }
                      >
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => openOffer(offer, "overview")}
                            title="Voir l'offre"
                            aria-label="Voir l'offre"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  title="Plus d'actions"
                                  aria-label="Plus d'actions"
                                >
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end" className="w-52">
                              <DropdownMenuItem
                                onClick={() => openOffer(offer, "edit")}
                              >
                                <Pencil />
                                Modifier
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openOffer(offer, "applications")}
                              >
                                <Users />
                                Voir les candidatures
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => toggleAvailability(offer)}
                              >
                                {offer.isAvailable ? <EyeOff /> : <Eye />}
                                {offer.isAvailable
                                  ? "Fermer l'offre"
                                  : "Réactiver l'offre"}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => setDeleteTarget(offer)}
                              >
                                <Trash2 />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="py-12">
                    <div className="flex flex-col items-center gap-2 text-center text-sm text-slate-500">
                      <SearchX className="h-6 w-6 text-slate-400" />
                      {offers.length === 0
                        ? "Aucune offre publiée pour le moment."
                        : "Aucune offre ne correspond à vos critères."}
                      {hasActiveFilters && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={resetFilters}
                        >
                          Réinitialiser les filtres
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <p className="text-sm text-slate-500">
          {rangeStart}–{rangeEnd} sur {filteredOffers.length} offre
          {filteredOffers.length > 1 ? "s" : ""}
        </p>
        <Pagination className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  setPage(Math.max(1, currentPage - 1));
                }}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, index) => (
              <PaginationItem key={index}>
                <PaginationLink
                  href="#"
                  isActive={currentPage === index + 1}
                  onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                    event.preventDefault();
                    setPage(index + 1);
                  }}
                >
                  {index + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
                  event.preventDefault();
                  setPage(Math.min(totalPages, currentPage + 1));
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      {selectedOffer && (
        <AdminOfferDialog
          key={dialog.session}
          offer={selectedOffer}
          open={dialog.open}
          initialView={dialog.view}
          onOpenChange={(open) =>
            setDialog((current) => ({ ...current, open }))
          }
          onUpdateOffer={onUpdateOffer}
          onDeleteOffer={onDeleteOffer}
        />
      )}

      <AdminOfferDeleteDialog
        offer={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={onDeleteOffer}
      />
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  className,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <Card className="flex-row items-center gap-3 border-slate-200 p-4 shadow-sm">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          className,
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl leading-none font-bold text-slate-900">
          {value}
        </p>
        <p className="mt-1 truncate text-xs text-slate-500">{label}</p>
      </div>
    </Card>
  );
}
