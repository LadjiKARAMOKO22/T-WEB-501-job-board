import { type ChangeEvent, type SyntheticEvent, useState } from "react";
import { Search, MapPin } from "lucide-react";

// ici on a les types de contrat (mêmes valeurs que dans la base : CDI, CDD, ALT, STAGE)
export const CONTRACTS = [
  { value: "", label: "Tous" },
  { value: "CDI", label: "CDI" },
  { value: "CDD", label: "CDD" },
  { value: "ALT", label: "Alternance" },
  { value: "STAGE", label: "Stage" },
] as const;

interface SearchHeroProps {
  onSearch: (params: { q: string; city: string }) => void;
  contract: string;
  onContractChange: (contract: string) => void;
}

export default function SearchHero({
  onSearch,
  contract,
  onContractChange,
}: SearchHeroProps) {
  const [q, setQ] = useState(""); // texte du champ "Quoi ?"
  const [city, setCity] = useState(""); // texte du champ "Où ?"

  const submit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault(); // empêche le rechargement de la page
    onSearch({ q, city }); // envoie la recherche à la page parente (Home)
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-dark via-brand to-indigo-400">
      {/* Formes décoratives (cercles en arrière-plan) */}
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
      <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-accent/20" />

      <div className="relative mx-auto max-w-5xl px-4 py-16 text-center md:py-24">
        <h1 className="text-3xl font-extrabold leading-tight text-white md:text-5xl">
          Trouvez le job qui vous <span className="text-accent">ressemble</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-indigo-100 md:text-lg">
          CDI, CDD, alternance ou stage : des centaines d'offres réunies au même
          endroit.
        </p>

        {/* Barre de recherche "Quoi ? / Où ?" */}
        <form
          onSubmit={submit}
          className="mx-auto mt-10 flex max-w-4xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl md:flex-row md:rounded-full"
        >
          <label className="flex flex-1 items-center gap-3 rounded-full px-4 py-3">
            <Search className="shrink-0 text-brand" size={20} />
            <input
              value={q}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setQ(e.target.value)
              }
              placeholder="Métier, mot-clé, entreprise…"
              className="w-full bg-transparent outline-none placeholder:text-slate-400"
            />
          </label>

          <div className="hidden w-px bg-slate-200 md:block" />

          <label className="flex flex-1 items-center gap-3 rounded-full px-4 py-3">
            <MapPin className="shrink-0 text-brand" size={20} />
            <input
              value={city}
              onChange={(e: ChangeEvent<HTMLInputElement>) =>
                setCity(e.target.value)
              }
              placeholder="Ville, département…"
              className="w-full bg-transparent outline-none placeholder:text-slate-400"
            />
          </label>

          <button
            type="submit"
            className="rounded-full bg-accent px-8 py-3 font-bold text-slate-900 transition hover:brightness-95"
          >
            Rechercher
          </button>
        </form>

        {/* Filtres rapides par type de contrat */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {CONTRACTS.map((c) => (
            <button
              key={c.value}
              onClick={() => onContractChange(c.value)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                contract === c.value
                  ? "border-white bg-white text-brand-dark"
                  : "border-white/40 text-white hover:bg-white/10"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
