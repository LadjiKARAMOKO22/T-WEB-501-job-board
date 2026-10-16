import { useState, ChangeEvent, SubmitEvent } from "react";
import { Send, Loader2, CircleCheck, FileText, Paperclip } from "lucide-react";
import { useApplyToOffer } from "../hooks";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../lib/utils";
import ResumePickerDialog from "../pages/Profile/components/ResumePickerDialog";
import type { Resume, User } from "../types";

// Valeurs de départ du formulaire : pré-remplies avec le profil si connecté
const initialForm = (user: User | null) => ({
  firstName: user?.firstname ?? "",
  lastName: user?.lastname ?? "",
  email: user?.email ?? "",
  phone: user?.phone ?? "",
  message: "",
});

interface ApplyFormProps {
  offerId: string | number;
  onCancel: () => void;
}

type Status = "idle" | "success" | "error";

export default function ApplyForm({ offerId, onCancel }: ApplyFormProps) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => initialForm(user));
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const applyMutation = useApplyToOffer();

  // Seuls les candidats connectés (STUDENT) peuvent joindre un de leurs CVs
  const canAttachResume = user?.role === "STUDENT";
  const [resume, setResume] = useState<Resume | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Met à jour le bon champ grâce à l'attribut "name" de l'input
  const update = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // pas de rechargement de la page
    try {
      await applyMutation.mutateAsync({
        offer_id: offerId,
        ...form,
        resume_id: resume?.id,
      });
      setStatus("success");
      setForm(initialForm(user));
      setResume(null);
    } catch (err) {
      // Ex : 409 si l'utilisateur a déjà postulé (candidature en cours, acceptée ou refusée)
      setErrorMessage(
        getApiErrorMessage(
          err,
          "Impossible d'envoyer la candidature (le backend est-il lancé ?).",
        ),
      );
      setStatus("error");
    }
  };

  // Message affiché une fois la candidature envoyée
  if (status === "success") {
    return (
      <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-700">
        <CircleCheck /> Candidature envoyée ! Le recruteur reviendra vers vous.
      </div>
    );
  }

  // Style commun à tous les champs
  const input =
    "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <form onSubmit={submit} className="grid gap-3 md:grid-cols-2">
      <input
        required
        name="firstName"
        value={form.firstName}
        onChange={update}
        placeholder="Prénom"
        className={input}
      />
      <input
        required
        name="lastName"
        value={form.lastName}
        onChange={update}
        placeholder="Nom"
        className={input}
      />
      <input
        required
        type="email"
        name="email"
        value={form.email}
        onChange={update}
        placeholder="Email"
        className={input}
      />
      <input
        name="phone"
        value={form.phone}
        onChange={update}
        placeholder="Téléphone"
        className={input}
      />
      <textarea
        required
        name="message"
        value={form.message}
        onChange={update}
        rows={4}
        placeholder="Votre message au recruteur…"
        className={`${input} md:col-span-2`}
      />

      {/* CV joint : ouvre la popup de sélection / dépôt */}
      {canAttachResume && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed border-slate-300 p-3 md:col-span-2">
          {resume ? (
            <span className="flex min-w-0 items-center gap-2 text-sm text-slate-700">
              <FileText size={18} className="shrink-0 text-red-500" />
              <span className="truncate">{resume.original_name}</span>
            </span>
          ) : (
            <span className="text-sm text-slate-500">Aucun CV joint</span>
          )}
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="ml-auto flex items-center gap-2 rounded-full border border-brand px-4 py-1.5 text-sm font-semibold text-brand hover:bg-brand/5"
          >
            <Paperclip size={16} />
            {resume ? "Changer de CV" : "Ajouter mon CV"}
          </button>
        </div>
      )}
      {!user && (
        <p className="text-sm text-slate-500 md:col-span-2">
          Connectez-vous pour joindre un de vos CVs à votre candidature.
        </p>
      )}

      {status === "error" && (
        <p className="text-sm text-red-600 md:col-span-2">{errorMessage}</p>
      )}

      <div className="flex gap-3 md:col-span-2">
        <button
          type="submit"
          disabled={applyMutation.isPending}
          className="flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {applyMutation.isPending ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Send size={18} />
          )}
          Envoyer ma candidature
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full px-5 py-2.5 font-semibold text-slate-600 hover:bg-slate-100"
        >
          Annuler
        </button>
      </div>

      {canAttachResume && (
        <ResumePickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          selectedId={resume?.id ?? null}
          onSelect={setResume}
        />
      )}
    </form>
  );
}
