import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  CONTRACT_TYPE_LABELS,
  contractTypeClass,
  formatLongDate,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/lib/utils";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useUpdateOffer } from "../../../../hooks";
import type { RecruiterOffer } from "../../../../types";
import { RecruiterOfferDeleteDialog } from "./RecruiterOfferDeleteDialog";

interface OfferPanelHeaderProps {
  offer: RecruiterOffer;
  onEdit: () => void;
  onDuplicate: () => void;
  onDeleted: () => void;
  onBack?: () => void;
}

/** Titre, métadonnées et actions de l'annonce sélectionnée */
export function OfferPanelHeader({
  offer,
  onEdit,
  onDuplicate,
  onDeleted,
  onBack,
}: OfferPanelHeaderProps) {
  const updateOffer = useUpdateOffer();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const toggleAvailability = () =>
    updateOffer.mutate({
      id: offer.id,
      data: { isAvailable: !offer.isAvailable },
    });

  return (
    <div className="space-y-4 border-b border-slate-200 p-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex cursor-pointer items-center gap-1 text-sm text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Toutes mes annonces
        </button>
      )}

      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="min-w-0 space-y-2">
          <h2 className="text-xl leading-tight font-bold break-words text-slate-900">
            {offer.title}
          </h2>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Building2 className="h-3.5 w-3.5" />
              {offer.company_name}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {offer.city || "Lieu non renseigné"}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              Publiée le {formatLongDate(offer.created_at)}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className={
                offer.isAvailable
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }
            >
              {offer.isAvailable ? "Ouverte" : "Fermée"}
            </Badge>
            <Badge
              variant="secondary"
              className={contractTypeClass[offer.contract_type]}
            >
              {CONTRACT_TYPE_LABELS[offer.contract_type]}
            </Badge>
            {offer.pending_count > 0 && (
              <Badge
                variant="secondary"
                className="bg-amber-100 text-amber-700"
              >
                {offer.pending_count} candidature
                {offer.pending_count > 1 ? "s" : ""} à traiter
              </Badge>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={toggleAvailability}
            disabled={updateOffer.isPending}
          >
            {updateOffer.isPending ? (
              <Loader2 className="animate-spin" />
            ) : offer.isAvailable ? (
              <EyeOff />
            ) : (
              <Eye />
            )}
            {offer.isAvailable ? "Fermer" : "Rouvrir"}
          </Button>
          <Button
            type="button"
            onClick={onEdit}
            className="bg-brand text-white hover:bg-brand-dark"
          >
            <Pencil />
            Modifier
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label="Plus d'actions"
                  title="Plus d'actions"
                >
                  <MoreHorizontal />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-56">
              {offer.isAvailable && (
                <DropdownMenuItem
                  render={<Link to={`/offers/${offer.id}`} target="_blank" />}
                >
                  <ExternalLink />
                  Voir sur le site
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={onDuplicate}>
                <Copy />
                Dupliquer l'annonce
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2 />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {updateOffer.isError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {getApiErrorMessage(updateOffer.error, "La mise à jour a échoué.")}
        </p>
      )}

      <RecruiterOfferDeleteDialog
        offer={offer}
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        onDeleted={onDeleted}
      />
    </div>
  );
}
