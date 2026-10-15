import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Server,
  Cloud,
  Code,
  Headphones,
  Network,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";
import SearchHero from "../../components/SearchHero";
import OfferPreviewCard from "../../components/OfferPreviewCard";
import Footer from "../../components/Footer";
import { useOffers } from "../../hooks";
import type { Offer, OfferFilters } from "../../types";

// Les métiers de la section "Explorez par métier"
const categories = [
  { label: "Systèmes", q: "système", icon: Server },
  { label: "Cloud", q: "cloud", icon: Cloud },
  { label: "Développement", q: "développeur", icon: Code },
  { label: "Support IT", q: "support", icon: Headphones },
  { label: "Réseaux", q: "réseau", icon: Network },
  { label: "DevOps", q: "devops", icon: ShieldCheck },
];

// Les villes de la section "Explorez par ville"
const cities = [
  { name: "Paris", image: "/cities/paris.jpg" },
  { name: "Lyon", image: "/cities/lyon.jpg" },
  { name: "Marseille", image: "/cities/marseille.jpg" },
  { name: "Lille", image: "/cities/lille.jpg" },
  { name: "Nantes", image: "/cities/nantes.jpg" },
  { name: "Toulouse", image: "/cities/toulouse.jpg" },
  { name: "Monaco", image: "/cities/monaco.jpg" },
];

export default function Home() {
  const [filters, setFilters] = useState<OfferFilters>({
    q: "",
    city: "",
    contract: "",
  });
  const [selected, setSelected] = useState<Offer | null>(null); // offre ouverte via "Voir l'offre"
  let navigate = useNavigate();
  // Récupération des offres optimisée avec TanStack Query
  const { data, isLoading: loading } = useOffers(filters);
  const offers = data?.offers ?? [];
  const fromApi = data?.fromApi ?? true;

  // Toutes les offres (sans filtres) pour compter les offres par ville
  const { data: allData } = useOffers();
  const allOffers = allData?.offers ?? [];

  const countByCity = (name: string) =>
    allOffers.filter((o) =>
      (o.city || "").toLowerCase().includes(name.toLowerCase()),
    ).length;

  const scrollToOffers = () =>
    document.getElementById("offres")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* 2. Bandeau + barre de recherche */}
      <SearchHero
        contract={filters.contract ?? ""}
        onContractChange={(contract: string) => {
          setFilters((prev) => ({ ...prev, contract }));
        }}
        onSearch={({ q, city }: { q: string; city: string }) => {
          setFilters((prev) => ({ ...prev, q, city }));
          scrollToOffers();
        }}
      />

      {/* 3. Chiffres clés */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-4 px-4 py-6 text-center">
          {[
            ["+500", "offres actives"],
            ["+120", "entreprises"],
            ["24h", "pour une réponse"],
          ].map(([n, t]) => (
            <div key={t}>
              <p className="text-2xl font-extrabold text-brand md:text-3xl">
                {n}
              </p>
              <p className="text-sm text-slate-500">{t}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Liste des offres */}

      <main
        id="offres"
        className="mx-auto w-full max-w-5xl flex-1 scroll-mt-20 px-4 py-12"
      >
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">
              Dernières offres
            </h2>
            <p className="text-slate-500">
              {loading ? "Recherche…" : `${offers.length} offre(s) trouvée(s)`}
            </p>
          </div>
          {(filters.q || filters.city || filters.contract) && (
            <button
              onClick={() => {
                setFilters({ q: "", city: "", contract: "" });
              }}
              className="text-sm font-semibold text-brand hover:underline"
            >
              Réinitialiser les filtres
            </button>
          )}
        </div>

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
          <Carousel opts={{ align: "start" }} className="px-12">
            <CarouselContent>
              {offers.map((o) => (
                <CarouselItem key={o.id} className="md:basis-1/2 lg:basis-1/3">
                  {/* "Voir l'offre" ouvre la page de détail /offers/:id */}
                  <OfferPreviewCard
                    offer={o}
                    onView={() => navigate(`/offers/${o.id}`)}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        )}
      </main>

      {/* 5. Recherche par ville */}

      <section id="villes" className="mx-auto w-full max-w-5xl px-4 py-14">
        <h2 className="text-2xl text-slate-900 md:text-3xl">
          Explorez les recruteurs
          <span className="block font-extrabold">
            par villes les plus recherchées
          </span>
        </h2>

        <Carousel opts={{ align: "start" }} className="mt-8 px-12">
          <CarouselContent>
            {cities.map(({ name, image }) => {
              const count = countByCity(name);
              return (
                <CarouselItem key={name} className="md:basis-1/2 lg:basis-1/3">
                  <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-slate-300 p-6">
                    {/* Image de fond + voile sombre pour la lisibilité */}
                    <img
                      src={image}
                      alt={name}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30" />

                    <div className="relative text-white">
                      <p className="text-2xl font-extrabold">{name}</p>
                      <p className="text-sm">{count} offre(s)</p>
                    </div>

                    {/* "Voir les offres" ouvre /jobs filtré sur la ville */}
                    <button
                      onClick={() =>
                        navigate(`/jobs?city=${encodeURIComponent(name)}`)
                      }
                      className="relative self-start rounded-full bg-white px-6 py-3 font-medium text-slate-900 hover:bg-slate-100"
                    >
                      Voir les offres
                    </button>
                  </div>
                </CarouselItem>
              );
            })}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </section>

      {/* 6. Recherche par métier */}

      <section id="metiers" className="bg-white py-14">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-center text-2xl font-extrabold text-slate-900">
            Explorez par métier
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
            {categories.map(({ label, q, icon: Icon }) => (
              <button
                key={label}
                onClick={() => {
                  setFilters({ ...filters, q });
                  scrollToOffers();
                }}
                className="group flex items-center gap-4 rounded-2xl border border-slate-200 p-5 text-left transition hover:border-brand hover:bg-brand-light"
              >
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-light text-brand group-hover:bg-brand group-hover:text-white">
                  <Icon size={22} />
                </span>
                <span className="font-semibold text-slate-800">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Bandeau recruteurs */}

      <section className="mx-auto w-full max-w-5xl px-4 py-14">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand-dark px-8 py-10 text-center md:flex-row md:text-left">
          <div>
            <h2 className="text-2xl font-extrabold text-white">
              Vous recrutez ?
            </h2>
            <p className="mt-2 text-indigo-200">
              Publiez votre offre et recevez des candidatures qualifiées.
            </p>
          </div>
          <a
            href="/register"
            className="flex items-center gap-2 rounded-full bg-highlight px-6 py-3 font-bold text-slate-900 hover:brightness-95"
          >
            Publier une offre <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* 8. Bas de page */}

      <Footer />
    </div>
  );
}
