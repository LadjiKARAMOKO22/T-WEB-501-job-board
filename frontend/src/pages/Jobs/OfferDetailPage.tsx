import { useState } from "react";
import { formatContractType } from "../../lib/formatters";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Briefcase, Loader2 } from "lucide-react";
import ApplyForm from "../../components/ApplyForm";
import ApplicationStatusBadge from "../../components/ApplicationStatusBadge";
import OfferBanner from "../../components/OfferBanner";
import { useAuth } from "../../context/AuthContext";
import { useMyApplicationForOffer, useOffer } from "../../hooks";
import { canApplyToOffers } from "../../lib/roles";

// Page de détail d'une offre : /offers/:id
export default function OfferDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>(); // l'id lu dans l'URL (toujours une string)
  // Partage le cache avec JobCard (« En savoir plus ») : pas de nouvel appel si déjà chargée
  const { data: offer, isLoading: loading } = useOffer(id);
  const [expanded, setExpanded] = useState(false); // "Voir plus" / "Voir moins"
  const [showApply, setShowApply] = useState(false); // affiche le formulaire de candidature
  // Déjà postulé : le bouton « Postuler » est remplacé par le statut de la candidature
  const application = useMyApplicationForOffer(Number(id));
  // Recruteurs et admins ne voient pas le bouton « Postuler »
  const { user } = useAuth();
  const canApply = canApplyToOffers(user?.role);

  // 1. Chargement
  if (loading) {
    return (
      <p className="flex items-center justify-center gap-2 py-24 text-slate-500">
        <Loader2 className="animate-spin" /> Chargement de l'offre…
      </p>
    );
  }

  // 2. Offre introuvable
  if (!offer) {
    return (
      <div className="py-24 text-center">
        <p className="text-slate-600">
          Cette offre n'existe pas ou n'est plus disponible.
        </p>
        <Link
          to="/"
          className="mt-4 inline-block font-semibold text-brand hover:underline"
        >
          Retour aux offres
        </Link>
      </div>
    );
  }

  // Le bouton "Voir plus" n'apparaît que si la description est longue
  const isLong = (offer.description ?? "").length > 400;

  // 3. Offre affichée
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6">
      {/* Bandeau : photo de l'offre, logo de l'entreprise, bouton retour */}
      <OfferBanner
        image={offer.image}
        logo={offer.logo}
        company={offer.company}
        onBack={() => navigate(-1)}
      />

      <div className="mx-auto max-w-4xl pt-10">
        {/* En-tête : titre, entreprise, ville · contrat, bouton Postuler */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl text-slate-900 md:text-4xl">
              {offer.title}
            </h1>
            <p className="mt-3 text-slate-800 underline">{offer.company}</p>
            <p className="mt-3 font-semibold text-slate-900">
              {offer.city} · {formatContractType(offer.contractType)}
            </p>
          </div>
          {canApply && application && (
            <ApplicationStatusBadge status={application.status} />
          )}
          {canApply && !application && (
            <button
              onClick={() =>
                // Visiteur : connexion obligatoire, retour sur cette offre ensuite
                user
                  ? setShowApply(!showApply)
                  : navigate("/login", { state: { from: `/offers/${id}` } })
              }
              className="rounded-full bg-brand px-8 py-2 font-semibold text-white hover:bg-brand-dark"
            >
              Postuler
            </button>
          )}
        </div>

        {/* Formulaire de candidature (réutilise ApplyForm) */}
        {canApply && showApply && (
          <div className="mt-6 rounded-lg border border-slate-200 p-5">
            <ApplyForm
              offerId={offer.id}
              onCancel={() => setShowApply(false)}
            />
          </div>
        )}

        {/* Badges : salaire, temps de travail */}
        <div className="mt-8 flex flex-wrap gap-3 text-sm text-slate-800">
          {offer.salary && (
            <span className="rounded bg-slate-100 px-3 py-2 font-bold">
              {offer.salary}
            </span>
          )}
          {offer.workingTime && (
            <span className="rounded bg-slate-100 px-3 py-2">
              {offer.workingTime}
            </span>
          )}
        </div>

        <hr className="my-10 border-slate-200" />

        {/* Détail du poste */}
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
            <Briefcase size={20} /> Détail du poste
          </h2>

          {/* whitespace-pre-line garde les retours à la ligne ; max-h coupe le texte tant qu'on n'a pas cliqué "Voir plus" */}
          <p
            className={`mt-5 whitespace-pre-line leading-relaxed text-slate-800 ${
              isLong && !expanded ? "max-h-64 overflow-hidden" : ""
            }`}
          >
            {offer.description}
          </p>

          {isLong && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-4 font-semibold text-slate-900 underline"
            >
              {expanded ? "Voir moins" : "Voir plus"}
            </button>
          )}
        </section>
      </div>
    </main>
  );
}
