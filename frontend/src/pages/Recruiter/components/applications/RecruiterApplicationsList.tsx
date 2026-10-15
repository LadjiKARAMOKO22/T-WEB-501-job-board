import { Input } from "@/components/ui/input";
import { getApiErrorMessage } from "@/lib/utils";
import { cn } from "cn";
import { Search } from "lucide-react";
import { useState } from "react";
import {
  useOfferApplications,
  useUpdateApplicationStatus,
} from "../../../../hooks";
import type { OfferApplicationStatus } from "../../../../types";
import { ApplicationCard } from "./ApplicationCard";
import {
  ApplicationsEmpty,
  ApplicationsError,
  ApplicationsSkeleton,
} from "./ApplicationsStates";

type ApplicationFilter = "ALL" | OfferApplicationStatus;

const FILTERS: { value: ApplicationFilter; label: string }[] = [
  { value: "ALL", label: "Toutes" },
  { value: "PENDING", label: "À traiter" },
  { value: "ACCEPTED", label: "Retenues" },
  { value: "REJECTED", label: "Refusées" },
];

interface RecruiterApplicationsListProps {
  offerId: number;
  offerTitle: string;
}

export function RecruiterApplicationsList({
  offerId,
  offerTitle,
}: RecruiterApplicationsListProps) {
  const [filter, setFilter] = useState<ApplicationFilter>("ALL");
  const [search, setSearch] = useState("");
  const {
    data: applications = [],
    isLoading,
    isError,
    refetch,
  } = useOfferApplications(offerId);
  const updateStatus = useUpdateApplicationStatus();

  if (isLoading) return <ApplicationsSkeleton />;
  if (isError) return <ApplicationsError onRetry={() => refetch()} />;
  if (applications.length === 0) return <ApplicationsEmpty />;

  const searchValue = search.trim().toLowerCase();
  const filteredApplications = applications.filter(
    (application) =>
      (filter === "ALL" || application.status === filter) &&
      (!searchValue ||
        `${application.firstname} ${application.lastname} ${application.email}`
          .toLowerCase()
          .includes(searchValue)),
  );

  const countByFilter = (value: ApplicationFilter) =>
    value === "ALL"
      ? applications.length
      : applications.filter((application) => application.status === value)
          .length;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filtrer par statut"
        >
          {FILTERS.map((item) => {
            const isActive = filter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => setFilter(item.value)}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  isActive
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
                )}
              >
                {item.label}
                <span className={isActive ? "text-white/70" : "text-slate-400"}>
                  {countByFilter(item.value)}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative sm:w-56">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
              setSearch(event.target.value)
            }
            placeholder="Nom ou email…"
            aria-label="Rechercher un candidat"
            className="h-8 bg-white pl-9"
          />
        </div>
      </div>

      {updateStatus.isError && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {getApiErrorMessage(
            updateStatus.error,
            "Le statut n'a pas pu être modifié.",
          )}
        </p>
      )}

      {filteredApplications.length > 0 ? (
        <ul className="space-y-2">
          {filteredApplications.map((application) => (
            <ApplicationCard
              key={application.id}
              application={application}
              offerTitle={offerTitle}
              onChangeStatus={(status) =>
                updateStatus.mutate({ id: application.id, offerId, status })
              }
            />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          <Search className="h-5 w-5 text-slate-400" />
          Aucune candidature ne correspond à ces critères.
        </div>
      )}
    </div>
  );
}
