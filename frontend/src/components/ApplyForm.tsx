import { useState, ChangeEvent, SubmitEvent } from "react";
import { Send, Loader2, CircleCheck } from "lucide-react";
import { applyToOffer } from "../api/offers";

// Valeurs de départ du formulaire (tous les champs vides)
const empty = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  message: "",
};

interface ApplyFormProps {
  offerId: string | number;
  onCancel: () => void;
}

type Status = "idle" | "sending" | "success" | "error";

export default function ApplyForm({ offerId, onCancel }: ApplyFormProps) {
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState<Status>("idle");

  // Met à jour le bon champ grâce à l'attribut "name" de l'input
  const update = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => 
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // pas de rechargement de la page
    setStatus("sending");
    try {
      await applyToOffer({ offer_id: offerId, ...form }); // POST /api/applications
      setStatus("success");
      setForm(empty);
    } catch {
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

      {status === "error" && (
        <p className="text-sm text-red-600 md:col-span-2">
          Impossible d'envoyer la candidature (le backend est-il lancé ?).
        </p>
      )}

      <div className="flex gap-3 md:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {status === "sending" ? (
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
    </form>
  );
}
