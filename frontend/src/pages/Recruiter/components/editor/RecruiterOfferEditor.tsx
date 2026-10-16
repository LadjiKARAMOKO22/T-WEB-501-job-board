import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Copy, Loader2, Megaphone, Pencil, Sparkles } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { RecruiterCompany, RecruiterOffer } from "../../../../types";
import { DESCRIPTION_MIN_LENGTH } from "../offerForm";
import { RecruiterOfferPreview } from "../RecruiterOfferPreview";
import { DiscardChangesDialog } from "./DiscardChangesDialog";
import { OfferConditionsSection } from "./OfferConditionsSection";
import { OfferEssentialsSection } from "./OfferEssentialsSection";
import { OfferImageSection } from "./OfferImageSection";
import { OfferProfileSection } from "./OfferProfileSection";
import { OfferQualityCard } from "./OfferQualityCard";
import { OfferVisibilitySection } from "./OfferVisibilitySection";
import { useOfferEditorForm, type OfferEditorMode } from "./useOfferEditorForm";

export type { OfferEditorMode } from "./useOfferEditorForm";

interface RecruiterOfferEditorProps {
  mode: OfferEditorMode;
  /** Offre source (obligatoire en modes edit et duplicate) */
  offer?: RecruiterOffer;
  company: RecruiterCompany | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (offer: RecruiterOffer) => void;
}

const FORM_ID = "recruiter-offer-form";

const HEADER: Record<
  OfferEditorMode,
  { title: string; description: string; icon: ReactNode }
> = {
  create: {
    title: "Publier une offre",
    description: "Décrivez le poste : l'aperçu se met à jour en temps réel.",
    icon: <Megaphone className="h-5 w-5" />,
  },
  duplicate: {
    title: "Dupliquer l'annonce",
    description: "Une nouvelle annonce pré-remplie à partir de l'existante.",
    icon: <Copy className="h-5 w-5" />,
  },
  edit: {
    title: "Modifier l'annonce",
    description: "Les modifications sont visibles immédiatement sur le site.",
    icon: <Pencil className="h-5 w-5" />,
  },
};

export function RecruiterOfferEditor({
  mode,
  offer,
  company,
  open,
  onOpenChange,
  onSaved,
}: RecruiterOfferEditorProps) {
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const editor = useOfferEditorForm({
    mode,
    offer,
    company,
    onSaved: (saved) => {
      onSaved(saved);
      onOpenChange(false);
    },
  });
  const { form, isEdit, isDirty, isSaving } = editor;

  const requestClose = (nextOpen: boolean) => {
    if (nextOpen || isSaving) return;
    if (isDirty) {
      setIsDiscardOpen(true);
      return;
    }
    onOpenChange(false);
  };

  const sectionProps = {
    form,
    errors: editor.errors,
    onChange: editor.handleChange,
    onUpdate: editor.update,
  };

  const submitLabel = isEdit
    ? "Enregistrer"
    : form.isAvailable
      ? "Publier l'offre"
      : "Enregistrer sans publier";

  const footerHint = isEdit
    ? isDirty
      ? "Modifications non enregistrées"
      : "Aucune modification"
    : form.description.trim().length < DESCRIPTION_MIN_LENGTH
      ? "Astuce : une description détaillée attire de meilleurs profils."
      : "Votre annonce est prête.";

  return (
    <Dialog open={open} onOpenChange={requestClose}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl">
        <DialogHeader className="flex-row items-center gap-3 border-b border-slate-200 p-5 pr-12">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-light text-brand">
            {HEADER[mode].icon}
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-lg font-semibold text-slate-900">
              {HEADER[mode].title}
            </DialogTitle>
            <DialogDescription className="text-slate-500">
              {HEADER[mode].description}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_400px]">
          <form
            id={FORM_ID}
            onSubmit={editor.handleSubmit}
            noValidate
            className="min-h-0 space-y-8 overflow-y-auto p-5 md:p-6"
          >
            <OfferEssentialsSection
              {...sectionProps}
              requireCompany={editor.requireCompany}
              companyName={editor.companyName}
            />
            <OfferConditionsSection {...sectionProps} />
            <OfferProfileSection
              {...sectionProps}
              onToggleLevel={editor.toggleLevel}
            />
            <OfferImageSection
              image={form.image}
              isUploading={editor.isUploadingImage}
              error={editor.imageError}
              onUpload={editor.uploadImage}
              onRemove={editor.removeImage}
            />
            <OfferVisibilitySection
              isAvailable={form.isAvailable}
              isEdit={isEdit}
              onChange={(isAvailable) =>
                editor.update("isAvailable", isAvailable)
              }
            />

            {editor.apiError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {editor.apiError}
              </p>
            )}
          </form>

          {/* Aperçu en direct */}
          <aside className="hidden min-h-0 space-y-5 overflow-y-auto border-l border-slate-200 bg-slate-50 p-5 lg:block">
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Aperçu candidat
              </p>
              <RecruiterOfferPreview
                form={form}
                companyName={editor.companyName}
                logo={isEdit ? offer?.logo : company?.logo}
              />
            </div>
            <OfferQualityCard form={form} />
          </aside>
        </div>

        <DialogFooter className="m-0 items-center rounded-none sm:justify-between">
          <p className="hidden text-xs text-slate-500 sm:block">{footerHint}</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={() => requestClose(false)}
              disabled={isSaving}
            >
              Annuler
            </Button>
            <Button
              type="submit"
              form={FORM_ID}
              disabled={
                isSaving || editor.isUploadingImage || (isEdit && !isDirty)
              }
              className="bg-brand text-white hover:bg-brand-dark"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSaving ? "Enregistrement…" : submitLabel}
            </Button>
          </div>
        </DialogFooter>

        <DiscardChangesDialog
          open={isDiscardOpen}
          onOpenChange={setIsDiscardOpen}
          onDiscard={() => {
            setIsDiscardOpen(false);
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
