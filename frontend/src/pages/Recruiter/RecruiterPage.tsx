import { KpiCard } from "@/components/KpiCard";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertCircle,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Home,
  Inbox,
  MousePointerClick,
  Plus,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useMediaQuery, useMyCompany, useMyOffers } from "../../hooks";
import type { RecruiterOffer } from "../../types";
import {
  RecruiterOfferEditor,
  type OfferEditorMode,
} from "./components/editor/RecruiterOfferEditor";
import {
  countOffersByStatus,
  filterOffers,
  type OfferSort,
  type OfferStatusFilter,
} from "./components/offer-list/offerListFilters";
import { RecruiterOfferList } from "./components/offer-list/RecruiterOfferList";
import {
  RecruiterOfferPanel,
  type OfferPanelView,
} from "./components/offer-panel/RecruiterOfferPanel";
import {
  RecruiterEmptyState,
  RecruiterLoadingState,
} from "./components/RecruiterPageStates";

interface EditorState {
  open: boolean;
  mode: OfferEditorMode;
  offer?: RecruiterOffer;
  // Incrémenté à chaque ouverture pour repartir d'un formulaire neuf
  session: number;
}

export default function RecruiterPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { data: offers = [], isLoading, isError, refetch } = useMyOffers();
  const { data: company = null } = useMyCompany();

  const [status, setStatus] = useState<OfferStatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<OfferSort>("recent");
  const [editor, setEditor] = useState<EditorState>({
    open: false,
    mode: "create",
    session: 0,
  });

  // Sélection et onglet dans l'URL : partageables et conservés au rafraîchissement
  const selectedParam = Number(searchParams.get("offer")) || undefined;
  const view: OfferPanelView =
    searchParams.get("view") === "preview" ? "preview" : "applications";

  const filteredOffers = filterOffers(offers, { status, search, sort });

  // Sur desktop, la première annonce est ouverte par défaut
  const selectedOffer =
    offers.find((offer) => offer.id === selectedParam) ??
    (isDesktop ? filteredOffers[0] : undefined);

  const counts = countOffersByStatus(offers);
  const totalApplications = offers.reduce(
    (total, offer) => total + offer.applications_count,
    0,
  );
  const totalPending = offers.reduce(
    (total, offer) => total + offer.pending_count,
    0,
  );

  const selectOffer = (
    id?: number,
    nextView: OfferPanelView = "applications",
  ) => {
    const params: Record<string, string> = {};
    if (id) params.offer = String(id);
    if (id && nextView !== "applications") params.view = nextView;
    setSearchParams(params);
  };

  const openEditor = (mode: OfferEditorMode, offer?: RecruiterOffer) =>
    setEditor((current) => ({
      open: true,
      mode,
      offer,
      session: current.session + 1,
    }));

  const handleSaved = (offer: RecruiterOffer) => {
    // Rend la nouvelle annonce visible même si un filtre la masquait
    if (editor.mode !== "edit") {
      setStatus("ALL");
      setSearch("");
    }
    selectOffer(offer.id, editor.mode === "edit" ? view : "preview");
  };

  const resetFilters = () => {
    setStatus("ALL");
    setSearch("");
  };

  const showList = isDesktop || !selectedOffer;
  const showPanel = isDesktop || !!selectedOffer;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">
                <Home className="h-4 w-4" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Espace recruteur</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        {/* En-tête */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Espace recruteur
            </h1>
            <p className="text-slate-500">
              Bonjour {user?.firstname}, publiez vos offres, personnalisez vos
              annonces et suivez vos candidats.
            </p>
            {company && (
              <p className="flex items-center gap-1.5 pt-1 text-sm text-slate-600">
                <Building2 className="h-4 w-4 text-slate-400" />
                {company.name}
              </p>
            )}
          </div>
          <Button
            type="button"
            size="lg"
            onClick={() => openEditor("create")}
            className="bg-brand text-white shadow-sm hover:bg-brand-dark"
          >
            <Plus />
            Publier une offre
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard
            icon={<BriefcaseBusiness className="h-4 w-4" />}
            label="Annonces publiées"
            value={offers.length}
            className="bg-brand-light text-brand"
          />
          <KpiCard
            icon={<CheckCircle2 className="h-4 w-4" />}
            label="Annonces ouvertes"
            value={counts.OPEN}
            className="bg-emerald-50 text-emerald-600"
          />
          <KpiCard
            icon={<Users className="h-4 w-4" />}
            label="Candidatures reçues"
            value={totalApplications}
            className="bg-violet-50 text-violet-600"
          />
          <KpiCard
            icon={<Inbox className="h-4 w-4" />}
            label="À traiter"
            value={totalPending}
            className="bg-amber-50 text-amber-600"
          />
        </div>

        {isLoading ? (
          <RecruiterLoadingState />
        ) : isError ? (
          <Card className="flex-col items-center gap-3 border-red-200 bg-red-50 p-10 text-center text-red-700">
            <AlertCircle className="h-7 w-7" />
            <p className="font-medium">Impossible de charger vos annonces.</p>
            <Button type="button" variant="outline" onClick={() => refetch()}>
              Réessayer
            </Button>
          </Card>
        ) : offers.length === 0 ? (
          <RecruiterEmptyState onCreate={() => openEditor("create")} />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            {showList && (
              <aside className="lg:sticky lg:top-20 lg:flex lg:max-h-[calc(100vh-6rem)] lg:flex-col">
                <RecruiterOfferList
                  offers={filteredOffers}
                  counts={counts}
                  selectedId={selectedOffer?.id}
                  onSelect={(id) => selectOffer(id)}
                  status={status}
                  onStatusChange={setStatus}
                  search={search}
                  onSearchChange={setSearch}
                  sort={sort}
                  onSortChange={setSort}
                  onResetFilters={resetFilters}
                />
              </aside>
            )}

            {showPanel &&
              (selectedOffer ? (
                <RecruiterOfferPanel
                  key={selectedOffer.id}
                  offer={selectedOffer}
                  view={view}
                  onViewChange={(nextView) =>
                    selectOffer(selectedOffer.id, nextView)
                  }
                  onEdit={() => openEditor("edit", selectedOffer)}
                  onDuplicate={() => openEditor("duplicate", selectedOffer)}
                  onDeleted={() => selectOffer()}
                  onBack={isDesktop ? undefined : () => selectOffer()}
                />
              ) : (
                <Card className="items-center gap-2 border-dashed border-slate-300 p-12 text-center text-sm text-slate-500 shadow-none">
                  <MousePointerClick className="h-6 w-6 text-slate-400" />
                  Sélectionnez une annonce pour voir ses candidats.
                </Card>
              ))}
          </div>
        )}
      </div>

      {/* Monté dès la première ouverture pour conserver l'animation de fermeture */}
      {editor.session > 0 && (
        <RecruiterOfferEditor
          key={editor.session}
          mode={editor.mode}
          offer={editor.offer}
          company={company}
          open={editor.open}
          onOpenChange={(open) =>
            setEditor((current) => ({ ...current, open }))
          }
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
