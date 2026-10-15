import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { AdminOffer } from "../../../types";
import { getApiErrorMessage } from "./offerFormatters";

interface AdminOfferDeleteDialogProps {
  offer: AdminOffer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: number) => Promise<void>;
}

export function AdminOfferDeleteDialog({
  offer,
  open,
  onOpenChange,
  onConfirm,
}: AdminOfferDeleteDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applicationsCount = offer?.applications.length ?? 0;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isDeleting) return;
    setError(null);
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    if (!offer) return;
    setIsDeleting(true);
    setError(null);
    try {
      await onConfirm(offer.id);
      onOpenChange(false);
    } catch (err) {
      setError(getApiErrorMessage(err, "La suppression a échoué."));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-red-50 text-red-600">
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Supprimer l'offre</AlertDialogTitle>
          <AlertDialogDescription>
            L'offre « {offer?.title} » sera définitivement supprimée
            {applicationsCount > 0
              ? `, ainsi que ${applicationsCount} candidature${applicationsCount > 1 ? "s" : ""} associée${applicationsCount > 1 ? "s" : ""}`
              : ""}
            . Cette action est irréversible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Annuler</AlertDialogCancel>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isDeleting ? "Suppression..." : "Supprimer"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
