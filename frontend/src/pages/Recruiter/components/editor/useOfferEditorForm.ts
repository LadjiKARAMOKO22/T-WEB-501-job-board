import { validateImageFile } from "@/lib/media";
import { getApiErrorMessage } from "@/lib/utils";
import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  useCreateOffer,
  useUpdateOffer,
  useUploadOfferImage,
} from "../../../../hooks";
import type { RecruiterCompany, RecruiterOffer } from "../../../../types";
import {
  LEVEL_OPTIONS,
  emptyOfferForm,
  isSameOfferForm,
  toOfferForm,
  toOfferPayload,
  validateOfferForm,
  type OfferFormErrors,
  type OfferFormState,
} from "../offerForm";

/** create : nouvelle annonce · duplicate : nouvelle annonce pré-remplie · edit : modification */
export type OfferEditorMode = "create" | "duplicate" | "edit";

export type OfferFieldChangeHandler = (
  event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
) => void;

export type OfferFieldUpdater = <K extends keyof OfferFormState>(
  key: K,
  value: OfferFormState[K],
) => void;

/** Props communes aux sections du formulaire */
export interface OfferSectionProps {
  form: OfferFormState;
  errors: OfferFormErrors;
  onChange: OfferFieldChangeHandler;
  onUpdate: OfferFieldUpdater;
}

interface UseOfferEditorFormOptions {
  mode: OfferEditorMode;
  offer?: RecruiterOffer;
  company: RecruiterCompany | null;
  onSaved: (offer: RecruiterOffer) => void;
}

const initialForm = (mode: OfferEditorMode, offer?: RecruiterOffer) => {
  if (!offer || mode === "create") return emptyOfferForm();
  const form = toOfferForm(offer);
  return mode === "duplicate"
    ? { ...form, title: `${form.title} (copie)`, isAvailable: false }
    : form;
};

/**
 * État, validation et envoi du formulaire d'annonce (création, duplication, modification).
 */
export function useOfferEditorForm({
  mode,
  offer,
  company,
  onSaved,
}: UseOfferEditorFormOptions) {
  const [initial] = useState<OfferFormState>(() => initialForm(mode, offer));
  const [form, setForm] = useState<OfferFormState>(initial);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const createOffer = useCreateOffer();
  const updateOffer = useUpdateOffer();
  const uploadOfferImage = useUploadOfferImage();
  const isSaving = createOffer.isPending || updateOffer.isPending;
  const isUploadingImage = uploadOfferImage.isPending;

  const isEdit = mode === "edit";
  const requireCompany = !isEdit && !company;
  const errors = validateOfferForm(form, { requireCompany });
  const isDirty = !isSameOfferForm(form, initial);
  // Erreurs affichées après une première tentative d'envoi ;
  // l'incohérence de fourchette de salaire est signalée dès la saisie.
  const visibleErrors: OfferFormErrors = submitted
    ? errors
    : errors.salary_max
      ? { salary_max: errors.salary_max }
      : {};

  const companyName = isEdit
    ? (offer?.company_name ?? "")
    : (company?.name ?? form.company_name);

  const update: OfferFieldUpdater = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const handleChange: OfferFieldChangeHandler = (event) => {
    const { name, value } = event.target;
    update(name as keyof OfferFormState, value as never);
  };

  // Garde l'ordre de LEVEL_OPTIONS quel que soit l'ordre des clics
  const toggleLevel = (level: string) =>
    update(
      "level",
      form.level.includes(level)
        ? form.level.filter((item) => item !== level)
        : LEVEL_OPTIONS.filter(
            (option) => option === level || form.level.includes(option),
          ),
    );

  // L'image est envoyée dès sa sélection ; seul son chemin est enregistré avec l'offre
  const uploadImage = async (file: File) => {
    const validationError = validateImageFile(file);
    setImageError(validationError);
    if (validationError) return;
    try {
      update("image", await uploadOfferImage.mutateAsync(file));
    } catch (err) {
      setImageError(getApiErrorMessage(err, "L'envoi de l'image a échoué."));
    }
  };

  const removeImage = () => {
    setImageError(null);
    update("image", "");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setApiError(null);
    if (
      Object.keys(errors).length > 0 ||
      (isEdit && !isDirty) ||
      isUploadingImage
    )
      return;

    const payload = toOfferPayload(form, { withCompany: requireCompany });
    try {
      const saved =
        isEdit && offer
          ? await updateOffer.mutateAsync({ id: offer.id, data: payload })
          : await createOffer.mutateAsync(payload);
      onSaved(saved);
    } catch (err) {
      setApiError(getApiErrorMessage(err, "L'enregistrement a échoué."));
    }
  };

  return {
    form,
    errors: visibleErrors,
    apiError,
    isEdit,
    isDirty,
    isSaving,
    isUploadingImage,
    imageError,
    requireCompany,
    companyName,
    update,
    handleChange,
    toggleLevel,
    uploadImage,
    removeImage,
    handleSubmit,
  };
}
