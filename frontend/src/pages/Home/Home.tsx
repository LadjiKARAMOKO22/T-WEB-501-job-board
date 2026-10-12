import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext,} from "@/components/ui/carousel";
import { useEffect, useState } from "react";
import { Server, Cloud, Code, Headphones, Network, ShieldCheck, ArrowRight, Loader2,} from "lucide-react";
import SearchHero from "../../components/SearchHero";
import JobCard from "../../components/JobCard";
import OfferPreviewCard from "../../components/OfferPreviewCard";
import Footer from "../../components/Footer";
import { getOffers } from "../../api/offers";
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

export default function Home() {
  const [filters, setFilters] = useState<OfferFilters>({
    q: "",
    city: "",
    contract: "",
  });
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [fromApi, setFromApi] = useState(true);
  const [selected, setSelected] = useState<Offer | null>(null); // offre ouverte via "Voir l'offre"

  // Recharge les offres à chaque changement de filtre
  useEffect(() => {
    let ignore = false;
    getOffers(filters).then((res) => {
      if (ignore) return;
      setOffers(res.offers);
      setFromApi(res.fromApi);
      setLoading(false);
    });
    return () => {
      ignore = true;
    };
  }, [filters]);

  const scrollToOffers = () =>
    document.getElementById("offres")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* 2. Bandeau + barre de recherche */}
      <SearchHero
        contract={filters.contract ?? ""}
        onContractChange={(contract: string) => {
          setLoading(true);
          setFilters({ ...filters, contract });
        }}
        onSearch={({ q, city }: { q: string; city: string }) => {
          setLoading(true);
          setFilters({ ...filters, q, city });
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
                setLoading(true);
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
                  <OfferPreviewCard
                    offer={o}
                    onView={() => {
                      setSelected(o);
                      // attend le rendu du détail avant de défiler
                      setTimeout(() =>
                        document.getElementById("offre-detail")?.scrollIntoView({ behavior: "smooth" })
                      );
                    }}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        )}

        {/* Détail de l'offre choisie : description, "En savoir plus", "Postuler" */}
        {selected && (
          <div id="offre-detail" className="mt-8 scroll-mt-24">
            <JobCard key={selected.id} offer={selected} />
          </div>
        )}
      </main>

      {/* 5. Recherche par métier */}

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
                  setLoading(true);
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

      {/* 6. Bandeau recruteurs */}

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

      {/* 7. Bas de page */}
      
      <Footer />
    </div>
  );
}
