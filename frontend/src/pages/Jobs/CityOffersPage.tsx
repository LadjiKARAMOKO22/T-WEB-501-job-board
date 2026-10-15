import { useParams, useNavigate, Link } from "react-router-dom";
import { Loader2, ArrowLeft } from "lucide-react";
import OfferPreviewCard from "../../components/OfferPreviewCard";
import { useOffers } from "../../hooks";

// Page des offres d'une ville : /villes/:city
export default function CityOffersPage() {
  const { city = "" } = useParams<{ city: string }>(); // la ville lue dans l'URL
  const navigate = useNavigate();

  // Récupère seulement les offres de cette ville
  const { data, isLoading: loading } = useOffers({ city });
  const offers = data?.offers ?? [];
  const fromApi = data?.fromApi ?? true;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
      <Link to="/" className="mb-6 flex items-center gap-1 text-sm text-slate-500 hover:underline">
        <ArrowLeft size={16} /> Retour à l'accueil
      </Link>

      <h1 className="text-2xl font-extrabold text-slate-900 md:text-3xl">
        Offres à {city}
      </h1>
      <p className="mb-6 text-slate-500">
        {loading ? "Recherche…" : `${offers.length} offre(s) trouvée(s)`}
      </p>

      {!fromApi && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-700">
          Mode démo : l'API ne répond pas, des offres d'exemple sont affichées.
        </p>
      )}

      {loading ? (
        <p className="flex items-center justify-center gap-2 py-16 text-slate-500">
          <Loader2 className="animate-spin" /> Chargement des offres…
        </p>
      ) : offers.length === 0 ? (
        <p className="rounded-2xl bg-white py-16 text-center text-slate-500">
          Aucune offre à {city} pour le moment.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o) => (
            <OfferPreviewCard
              key={o.id}
              offer={o}
              onView={() => navigate(`/offers/${o.id}`)}
            />
          ))}
        </div>
      )}
    </main>
  );
}
