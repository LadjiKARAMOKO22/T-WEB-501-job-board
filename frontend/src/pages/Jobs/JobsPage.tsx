import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import JobCard from "../../components/JobCard";
import { CONTRACTS } from "../../components/SearchHero";
import { useOffers } from "../../hooks";

const PER_PAGE = 5; // nombre d'offres par page

type Filters = { q?: string; city?: string; contract?: string };

export default function JobsPage() {
  // Les filtres sont lus dans l'adresse : /jobs?q=cloud&city=Paris&contract=CDI
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const city = searchParams.get("city") || "";
  const contract = searchParams.get("contract") || "";

  const [qInput, setQInput] = useState(q);
  const [cityInput, setCityInput] = useState(city);
  const [page, setPage] = useState(1);

  // Récupération des offres optimisée avec TanStack Query
  const { data, isLoading: loading } = useOffers({ q, city, contract });
  const offers = data?.offers ?? [];
  const fromApi = data?.fromApi ?? true;

  // Réinitialise la pagination quand les filtres changent
  useEffect(() => {
    setPage(1);
  }, [q, city, contract]);

  // Met à jour l'adresse (sans recharger la page)
  const updateFilters = (changes: Filters) => {
    const next = { q, city, contract, ...changes };
    const params: Record<string, string> = {};
    Object.entries(next).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    setSearchParams(params);
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateFilters({ q: qInput, city: cityInput });
  };

  const reset = () => {
    setQInput("");
    setCityInput("");
    setSearchParams({});
  };

  // Pagination côté front
  const totalPages = Math.max(1, Math.ceil(offers.length / PER_PAGE));
  const visibleOffers = offers.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Barre de recherche */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
            Offres d’emploi
          </h1>
          <form
            onSubmit={submit}
            className="mt-5 flex flex-col gap-2 rounded-2xl border border-slate-200 p-2 md:flex-row md:rounded-full"
          >
            <label className="flex flex-1 items-center gap-3 px-4 py-2">
              <Search className="shrink-0 text-brand" size={20} />
              <input
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="Métier, mot-clé, entreprise…"
                className="w-full bg-transparent outline-none placeholder:text-slate-400"
              />
            </label>
            <div className="hidden w-px bg-slate-200 md:block" />
            <label className="flex flex-1 items-center gap-3 px-4 py-2">
              <MapPin className="shrink-0 text-brand" size={20} />
              <input
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                placeholder="Ville, département…"
                className="w-full bg-transparent outline-none placeholder:text-slate-400"
              />
            </label>
            <button
              type="submit"
              className="rounded-full bg-brand px-8 py-2.5 font-semibold text-white hover:bg-brand-dark"
            >
              Rechercher
            </button>
          </form>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[220px_1fr]">
        {/* Filtres à gauche */}
        <aside>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="mb-3 font-bold text-slate-900">Type de contrat</p>
            <div className="space-y-1">
              {CONTRACTS.map((c) => (
                <label
                  key={c.value}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"
                >
                  <input
                    type="radio"
                    name="contract"
                    checked={contract === c.value}
                    onChange={() => updateFilters({ contract: c.value })}
                    className="accent-brand"
                  />
                  <span className="text-sm text-slate-700">{c.label}</span>
                </label>
              ))}
            </div>
            {(q || city || contract) && (
              <button
                onClick={reset}
                className="mt-4 text-sm font-semibold text-brand hover:underline"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        </aside>

        {/* Résultats */}
        <main>
          <p className="mb-4 text-slate-500">
            {loading ? "Recherche…" : `${offers.length} offre(s) trouvée(s)`}
          </p>

          {!fromApi && (
            <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-700">
              Mode démo : l'API ne répond pas, des offres d'exemple sont
              affichées.
            </p>
          )}

          {loading ? (
            <p className="flex items-center justify-center gap-2 py-16 text-slate-500">
              <Loader2 className="animate-spin" /> Chargement des offres…
            </p>
          ) : offers.length === 0 ? (
            <p className="rounded-2xl bg-white py-16 text-center text-slate-500">
              Aucune offre ne correspond à votre recherche.
            </p>
          ) : (
            <>
              <div className="space-y-4">
                {visibleOffers.map((o) => (
                  <JobCard key={o.id} offer={o} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="rounded-full p-2 hover:bg-slate-200 disabled:opacity-30"
                    aria-label="Page précédente"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (n) => (
                      <button
                        key={n}
                        onClick={() => setPage(n)}
                        className={`h-9 w-9 rounded-full text-sm font-semibold ${n === page ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-200"}`}
                      >
                        {n}
                      </button>
                    ),
                  )}
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="rounded-full p-2 hover:bg-slate-200 disabled:opacity-30"
                    aria-label="Page suivante"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
