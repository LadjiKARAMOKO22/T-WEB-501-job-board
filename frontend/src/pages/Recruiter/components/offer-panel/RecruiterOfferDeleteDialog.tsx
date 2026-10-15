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
import { getApiErrorMessage } from "@/lib/utils";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useDeleteOffer } from "../../../../hooks";
import type { RecruiterOffer } from "../../../../types";

interface RecruiterOfferDeleteDialogProps {
  offer: RecruiterOffer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

export function RecruiterOfferDeleteDialog({
  offer,
  open,
  onOpenChange,
  onDeleted,
}: RecruiterOfferDeleteDialogProps) {
  const deleteOffer = useDeleteOffer();
  const [error, setError] = useState<string | null>(null);
  const count = offer.applications_count;

  const handleOpenChange = (nextOpen: boolean) => {
    if (deleteOffer.isPending) return;
    setError(null);
    onOpenChange(nextOpen);
  };

  const handleConfirm = async () => {
    setError(null);
    try {
      await deleteOffer.mutateAsync(offer.id);
      onOpenChange(false);
      onDeleted();
    } catch (err) {
      setError(getApiErrorMessage(err, "La suppression a échoué."));
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogMedia className="bg-red-50 text-red-600">
            <Trash2 />
          </AlertDialogMedia>
          <AlertDialogTitle>Supprimer l'annonce</AlertDialogTitle>
          <AlertDialogDescription>
            L'annonce « {offer.title} » sera définitivement supprimée
            {count > 0
              ? `, ainsi que ${count} candidature${count > 1 ? "s" : ""} reçue${count > 1 ? "s" : ""}`
              : ""}
            . Pour simplement la retirer du site, fermez-la plutôt.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteOffer.isPending}>
            Annuler
          </AlertDialogCancel>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={deleteOffer.isPending}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {deleteOffer.isPending
              ? "Suppression…"
              : "Supprimer définitivement"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
