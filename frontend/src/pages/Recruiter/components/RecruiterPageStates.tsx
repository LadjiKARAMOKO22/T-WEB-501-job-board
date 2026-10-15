import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Megaphone, Plus } from "lucide-react";

export function RecruiterEmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <Card className="items-center gap-4 border-slate-200 px-6 py-16 text-center shadow-sm">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-light text-brand">
        <Megaphone className="h-8 w-8" />
      </div>
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-slate-900">
          Publiez votre première offre
        </h2>
        <p className="mx-auto max-w-md text-slate-500">
          Rédigez votre annonce en quelques minutes avec un aperçu en direct.
          Les candidatures reçues s'afficheront ici.
        </p>
      </div>
      <Button
        type="button"
        size="lg"
        onClick={onCreate}
        className="bg-brand text-white hover:bg-brand-dark"
      >
        <Plus />
        Créer une annonce
      </Button>
    </Card>
  );
}

export function RecruiterLoadingState() {
  return (
    <div
      className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]"
      aria-busy="true"
      aria-label="Chargement des annonces"
    >
      <div className="space-y-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
          />
        ))}
      </div>
      <div className="hidden h-96 animate-pulse rounded-xl border border-slate-200 bg-white lg:block" />
    </div>
  );
}
