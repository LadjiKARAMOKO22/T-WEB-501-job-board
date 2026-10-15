import { Button } from "@/components/ui/button";
import { AlertCircle, Inbox } from "lucide-react";

export function ApplicationsSkeleton() {
  return (
    <ul className="space-y-2" aria-busy="true" aria-label="Chargement">
      {Array.from({ length: 3 }, (_, index) => (
        <li
          key={index}
          className="flex animate-pulse gap-3 rounded-xl border border-slate-200 p-4"
        >
          <div className="h-10 w-10 rounded-full bg-slate-100" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 w-1/3 rounded bg-slate-100" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ApplicationsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
      <AlertCircle className="h-6 w-6" />
      Impossible de charger les candidatures.
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        Réessayer
      </Button>
    </div>
  );
}

export function ApplicationsEmpty() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 p-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
        <Inbox className="h-6 w-6" />
      </div>
      <p className="font-medium text-slate-900">
        Aucune candidature pour le moment
      </p>
      <p className="max-w-sm text-sm text-slate-500">
        Les candidats qui postulent à cette annonce apparaîtront ici. Une
        annonce complète (salaire, description détaillée) attire plus de
        profils.
      </p>
    </div>
  );
}
