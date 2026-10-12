import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, ChevronDown } from "lucide-react";
import React, { useEffect, useState } from "react";

interface BanDialogProps {
  isOpen: boolean;
  onClose: () => void;
  userId: number | null;
  userName?: string;
  initialType?: "temporaire" | "definitif";
  onConfirm: (durationDays: number | null, reason: string) => Promise<void>;
}

const DURATION_OPTIONS = [
  { value: "1", label: "1 jour (24 heures)" },
  { value: "3", label: "3 jours" },
  { value: "7", label: "7 jours (1 semaine)" },
  { value: "14", label: "14 jours (2 semaines)" },
  { value: "30", label: "30 jours (1 mois)" },
  { value: "90", label: "90 jours (3 mois)" },
  { value: "permanent", label: "Bannissement définitif" },
  { value: "custom", label: "Personnalisé..." },
];

export function BanDialog({
  isOpen,
  onClose,
  userName,
  initialType = "temporaire",
  onConfirm,
}: BanDialogProps) {
  const [duration, setDuration] = useState<string>("7");
  const [customDays, setCustomDays] = useState<string>("14");
  const [reason, setReason] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDuration(initialType === "definitif" ? "permanent" : "7");
      setCustomDays("14");
      setReason("");
      setIsSubmitting(false);
    }
  }, [isOpen, initialType]);

  const presetReasons = [
    "Non-respect des règles",
    "Comportement inapproprié",
    "Spam ou fraude",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const isPermanent = duration === "permanent";
      const days = isPermanent
        ? null
        : duration === "custom"
          ? Math.max(1, parseInt(customDays, 10) || 1)
          : parseInt(duration, 10);

      const finalReason =
        reason.trim() ||
        (isPermanent
          ? "Bannissement définitif"
          : `Suspension temporaire (${days} jours)`);

      await onConfirm(days, finalReason);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const calculateEndDate = () => {
    if (duration === "permanent") return null;
    const days =
      duration === "custom"
        ? Math.max(1, parseInt(customDays, 10) || 1)
        : parseInt(duration, 10);
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const selectedDurationLabel =
    DURATION_OPTIONS.find((opt) => opt.value === duration)?.label ||
    "Sélectionner une durée";

  return (
    <AlertDialog
      open={isOpen}
      onOpenChange={(open: boolean) => !open && onClose()}
    >
      <AlertDialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {duration === "permanent"
                ? "Bannir l'utilisateur"
                : "Suspendre l'utilisateur"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {userName
                ? `Configurer la sanction pour ${userName}.`
                : "Définissez la durée et le motif de la sanction."}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Durée de l'exclusion</Label>
              <DropdownMenu>
                <DropdownMenuTrigger
                  type="button"
                  className="flex h-10 w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
                >
                  <span className="font-medium text-slate-800">
                    {selectedDurationLabel}
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="w-(--anchor-width) min-w-[240px] p-1 bg-white border border-slate-200 shadow-lg rounded-xl z-[60]"
                >
                  {DURATION_OPTIONS.map((opt) => (
                    <DropdownMenuItem
                      key={opt.value}
                      onClick={() => setDuration(opt.value)}
                      className={`flex items-center justify-between cursor-pointer px-3 py-2 text-sm rounded-lg transition-colors hover:bg-slate-100 ${
                        duration === opt.value
                          ? "bg-slate-100 font-semibold text-slate-900"
                          : "text-slate-700"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {duration === opt.value && (
                        <Check className="h-4 w-4 text-slate-900" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {duration === "custom" && (
              <div className="space-y-1.5 pl-1">
                <Label htmlFor="custom-days">Nombre de jours</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="custom-days"
                    type="number"
                    min="1"
                    value={customDays}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      setCustomDays(e.target.value)
                    }
                    className="h-9 w-32"
                  />
                  <span className="text-sm text-slate-500">jours</span>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="ban-reason">Raison / Motif</Label>
              <Input
                id="ban-reason"
                type="text"
                value={reason}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setReason(e.target.value)
                }
                placeholder="Ex: Non-respect des conditions d'utilisation"
                className="h-9"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {presetReasons.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setReason(preset)}
                    className="text-xs px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
              {duration === "permanent" ? (
                <p className="font-medium">
                  Le compte sera banni définitivement sans date de fin.
                </p>
              ) : (
                <p>
                  L'accès sera bloqué jusqu'au{" "}
                  <strong className="font-semibold">
                    {calculateEndDate()}
                  </strong>
                  .
                </p>
              )}
            </div>
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Annuler
            </AlertDialogCancel>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-red-600 hover:bg-red-700 text-white cursor-pointer"
            >
              {isSubmitting
                ? "Application..."
                : duration === "permanent"
                  ? "Bannir définitivement"
                  : "Appliquer la suspension"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
