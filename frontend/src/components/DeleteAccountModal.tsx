import { useEffect, useState, type ChangeEvent } from "react";
import { AlertTriangle, Loader2, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title?: string;
  description?: string;
  userName?: string;
  isSelf?: boolean;
  loading?: boolean;
}

export function DeleteAccountModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  userName,
  isSelf = false,
  loading = false,
}: DeleteAccountModalProps) {
  const [confirmText, setConfirmText] = useState("");
  const [internalLoading, setInternalLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setConfirmText("");
    }
  }, [isOpen]);

  const isDeleting = loading || internalLoading;
  const isMatch = confirmText.trim() === "DELETE";

  const handleConfirm = async () => {
    if (!isMatch || isDeleting) return;

    try {
      setInternalLoading(true);
      await onConfirm();
      onClose();
    } finally {
      setInternalLoading(false);
    }
  };

  const modalTitle =
    title ||
    (isSelf
      ? "Supprimer définitivement mon compte"
      : `Supprimer le compte ${userName ? `de ${userName}` : ""}`);

  const modalDescription =
    description ||
    (isSelf
      ? "Cette action est irréversible. Votre profil, vos candidatures et l'ensemble de vos CVs seront définitivement effacés."
      : `Cette action est irréversible. Le compte ${userName ? `de ${userName}` : "de cet utilisateur"} et toutes ses données associées seront définitivement supprimés.`);

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open) => !isDeleting && !open && onClose()}
    >
      <AlertDialogContent className="max-w-md w-full p-6 bg-white rounded-2xl shadow-xl border border-slate-200">
        <AlertDialogHeader className="sm:text-left text-left gap-3">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={24} />
          </div>
          <div>
            <AlertDialogTitle className="text-lg font-bold text-slate-900">
              {modalTitle}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-600 mt-1">
              {modalDescription}
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>

        <div className="space-y-3 my-2 pt-2 border-t border-slate-100">
          <Label
            htmlFor="delete-confirm-input"
            className="text-xs font-semibold text-slate-700"
          >
            Pour confirmer, veuillez saisir{" "}
            <span className="font-mono font-bold text-red-600">DELETE</span>{" "}
            ci-dessous :
          </Label>
          <Input
            id="delete-confirm-input"
            type="text"
            value={confirmText}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setConfirmText(e.target.value)
            }
            placeholder="DELETE"
            disabled={isDeleting}
            autoComplete="off"
            className="font-mono tracking-wider uppercase border-slate-300 focus:border-red-500 focus:ring-red-200"
          />
        </div>

        <AlertDialogFooter className="mt-4 gap-2 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="cursor-pointer"
          >
            Annuler
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={!isMatch || isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDeleting ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Trash2 size={16} />
            )}
            {isDeleting
              ? "Suppression en cours..."
              : "Supprimer définitivement"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
