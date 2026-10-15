import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Hourglass,
  Loader2,
  MapPin,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { cn } from "cn";
import {
  applicationStatusClass,
  applicationStatusLabel,
  formatContractType,
  formatLongDate,
} from "@/lib/formatters";
import { useMyApplications, useNotifications } from "../../../hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import type { Application, OfferApplicationStatus } from "../../../types";

// Ce que signifie chaque statut pour le candidat
const STATUS_MESSAGE: Record<
  OfferApplicationStatus,
  { icon: LucideIcon; className: string; text: string }
> = {
  PENDING: {
    icon: Hourglass,
    className: "text-slate-500",
    text: "En cours d'examen par le recruteur.",
  },
  ACCEPTED: {
    icon: CheckCircle2,
    className: "bg-emerald-50 text-emerald-700",
    text: "Votre profil a été retenu : le recruteur va vous contacter.",
  },
  REJECTED: {
    icon: XCircle,
    className: "bg-slate-50 text-slate-600",
    text: "Le recruteur n'a pas donné suite à cette candidature.",
  },
};

function ApplicationCard({
  application,
  isNew,
  isHighlighted,
}: {
  application: Application;
  isNew: boolean;
  isHighlighted: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const status = STATUS_MESSAGE[application.status];
  const StatusIcon = status.icon;

  // Arrivée depuis une notification : on amène la candidature à l'écran
  useEffect(() => {
    if (isHighlighted) {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [isHighlighted]);

  return (
    <div
      ref={ref}
      className={cn(
        "space-y-3 p-4 rounded-lg border bg-white hover:shadow-sm transition-shadow",
        isHighlighted
          ? "border-brand ring-2 ring-brand/20"
          : "border-slate-200",
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/offers/${application.offer_id}`}
              className="font-semibold text-slate-900 truncate hover:text-brand hover:underline"
            >
              {application.title}
            </Link>
            <span
              className={cn(
                "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                applicationStatusClass[application.status],
              )}
            >
              {applicationStatusLabel[application.status]}
            </span>
            {isNew && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-brand text-white">
                Nouveau
              </span>
            )}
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
              {formatContractType(application.contract_type)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400 whitespace-nowrap">
          <Clock size={14} className="shrink-0" />
          Postulé le {formatLongDate(application.created_at)}
        </div>
      </div>

      <p
        className={cn(
          "flex items-center gap-2 rounded-md text-sm",
          application.status !== "PENDING" && "px-3 py-2",
          status.className,
        )}
      >
        <StatusIcon size={16} className="shrink-0" />
        {status.text}
        {application.status === "REJECTED" && (
          <Link
            to="/jobs"
            className="ml-auto shrink-0 font-medium text-brand hover:underline"
          >
            Voir d'autres offres
          </Link>
        )}
      </p>
    </div>
  );
}

export function ProfileApplicationsTab() {
  const { data: applications = [], isLoading, isError } = useMyApplications();
  const { data: notificationsData } = useNotifications();
  const [searchParams] = useSearchParams();
  const highlightedId = Number(searchParams.get("application")) || null;

  // Candidatures dont la décision n'a pas encore été vue
  const unreadApplicationIds = new Set(
    notificationsData?.notifications
      .filter((notification) => !notification.is_read)
      .map((notification) => notification.application_id),
  );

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
          <ApplicationCard
            key={application.id}
            application={application}
            isNew={unreadApplicationIds.has(application.id)}
            isHighlighted={application.id === highlightedId}
          />
        ))}
      </CardContent>
    </Card>
  );
}
