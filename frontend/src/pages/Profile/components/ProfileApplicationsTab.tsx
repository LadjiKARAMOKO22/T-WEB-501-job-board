import { Briefcase, Building2, Clock, Loader2, MapPin } from "lucide-react";
import { useMyApplications } from "../../../hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import type { Application, ApplicationStatus } from "../../../types";

const STATUS_CONFIG: Record<
  ApplicationStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "En attente",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  accepted: {
    label: "Acceptée",
    className: "bg-green-50 text-green-700 border border-green-200",
  },
  rejected: {
    label: "Refusée",
    className: "bg-red-50 text-red-700 border border-red-200",
  },
};

const CONTRACT_LABELS: Record<string, string> = {
  CDI: "CDI",
  CDD: "CDD",
  ALT: "Alternance",
  STAGE: "Stage",
};

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function ApplicationCard({ application }: { application: Application }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-slate-200 bg-white hover:shadow-sm transition-shadow">
      <div className="space-y-1.5 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-slate-900 truncate">
            {application.title}
          </h3>
          <StatusBadge status={application.status} />
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
          <span className="flex items-center gap-1.5">
            <Building2 size={14} className="shrink-0" />
            {application.company_name}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={14} className="shrink-0" />
            {application.city}
          </span>
          <span className="flex items-center gap-1.5">
            <Briefcase size={14} className="shrink-0" />
            {CONTRACT_LABELS[application.contract_type] ??
              application.contract_type}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
        <Clock size={14} className="shrink-0" />
        Postulé le {formatDate(application.created_at)}
      </div>
    </div>
  );
}

export function ProfileApplicationsTab() {
  const { data: applications = [], isLoading, isError } = useMyApplications();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <p className="text-sm text-red-500">
            Une erreur est survenue lors du chargement de vos candidatures.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Briefcase className="mx-auto mb-3 text-slate-300" size={40} />
          <p className="text-sm text-slate-500">
            Vous n'avez encore postulé à aucune offre.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Mes candidatures</CardTitle>
        <CardDescription>
          {applications.length} candidature{applications.length > 1 ? "s" : ""}{" "}
          envoyée{applications.length > 1 ? "s" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {applications.map((application) => (
          <ApplicationCard key={application.id} application={application} />
        ))}
      </CardContent>
    </Card>
  );
}
