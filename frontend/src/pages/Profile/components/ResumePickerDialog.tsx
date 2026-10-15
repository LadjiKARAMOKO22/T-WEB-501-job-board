import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, Check, FileText, FileUp, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import { useResumes, useUploadResume } from "../../../hooks";
import { MAX_RESUMES, validateResumeFile } from "@/lib/resume";
import { formatDate, formatFileSize } from "@/lib/formatters";
import type { Resume } from "../../../types";

interface ResumePickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedId: number | null;
  onSelect: (resume: Resume) => void;
}

export default function ResumePickerDialog({
  open,
  onOpenChange,
  selectedId,
  onSelect,
}: ResumePickerDialogProps) {
  const { data: resumes = [], isLoading } = useResumes();
  const uploadMutation = useUploadResume();

  // CV coché dans la popup (validé seulement au clic sur « Joindre ce CV »)
  const [choice, setChoice] = useState<number | null>(selectedId);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasReachedLimit = resumes.length >= MAX_RESUMES;
  const uploading = uploadMutation.isPending;

  // À chaque ouverture, on repart du CV déjà joint au formulaire
  useEffect(() => {
    if (open) {
      setChoice(selectedId);
      setError(null);
    }
  }, [open, selectedId]);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // permet de re-choisir le même fichier
    if (!file) return;

    setError(null);
    const validationError = validateResumeFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const newResume = await uploadMutation.mutateAsync(file);
      setChoice(newResume.id); // le CV tout juste déposé est sélectionné
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors du dépôt de votre CV.",
      );
    }
  };

  const confirm = () => {
    const resume = resumes.find((r) => r.id === choice);
    if (!resume) return;
    onSelect(resume);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Joindre un CV</DialogTitle>
          <DialogDescription>
            Choisissez un de vos CVs ou déposez-en un nouveau ({resumes.length}{" "}
            / {MAX_RESUMES}).
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-slate-400">
            <Loader2 className="animate-spin" size={18} />
            <span className="text-sm">Chargement de vos CVs...</span>
          </div>
        ) : resumes.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Aucun CV enregistré pour le moment.
          </p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto">
            {resumes.map((resume) => {
              const isSelected = resume.id === choice;
              return (
                <li key={resume.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setChoice(resume.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-brand bg-brand/5 ring-2 ring-brand/20"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <FileText size={20} className="shrink-0 text-red-500" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {resume.original_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(resume.file_size)} • Ajouté le{" "}
                        {formatDate(resume.created_at)}
                      </p>
                    </div>
                    {isSelected && (
                      <Check size={18} className="shrink-0 text-brand" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".pdf,application/pdf"
          className="hidden"
        />

        <DialogFooter className="items-center sm:justify-between">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={hasReachedLimit || uploading}
            title={
              hasReachedLimit
                ? `Limite de ${MAX_RESUMES} CVs atteinte : supprimez-en un depuis votre profil.`
                : undefined
            }
            className="flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <FileUp size={16} />
            )}
            Déposer un nouveau CV
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={!resumes.some((r) => r.id === choice)}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            Joindre ce CV
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
