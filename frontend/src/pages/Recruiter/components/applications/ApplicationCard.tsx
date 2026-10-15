import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  applicationStatusClass,
  applicationStatusLabel,
  formatDateTime,
  getInitials,
} from "@/lib/formatters";
import { getResumeUrl } from "@/lib/resume";
import { cn } from "cn";
import {
  BellRing,
  Check,
  FileText,
  Mail,
  MailWarning,
  Phone,
  RotateCcw,
  UserCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import type {
  OfferApplication,
  OfferApplicationStatus,
} from "../../../../types";

const MESSAGE_PREVIEW_LENGTH = 220;

interface ApplicationCardProps {
  application: OfferApplication;
  offerTitle: string;
  onChangeStatus: (status: OfferApplicationStatus) => void;
}

export function ApplicationCard({
  application,
  offerTitle,
  onChangeStatus,
}: ApplicationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const message = application.message?.trim() ?? "";
  const isLongMessage = message.length > MESSAGE_PREVIEW_LENGTH;
  const mailto = `mailto:${application.email}?subject=${encodeURIComponent(
    `Votre candidature : ${offerTitle}`,
  )}`;

  return (
    <li
      className={cn(
        "rounded-xl border bg-white p-4 transition-colors",
        application.status === "PENDING"
          ? "border-slate-200"
          : "border-slate-100 bg-slate-50/60",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-light text-sm font-semibold text-brand">
          {getInitials(application.firstname, application.lastname)}
        </div>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <p className="truncate font-semibold text-slate-900">
                {application.firstname} {application.lastname}
              </p>
              {application.user_id && (
                <span
                  className="flex items-center gap-0.5 text-xs text-slate-400"
                  title="Candidat inscrit sur JobBoard"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Inscrit
                </span>
              )}
            </div>
            <Badge
              variant="secondary"
              className={applicationStatusClass[application.status]}
            >
              {applicationStatusLabel[application.status]}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <a
              href={mailto}
              className="flex min-w-0 items-center gap-1 text-blue-600 hover:underline"
            >
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{application.email}</span>
            </a>
            {application.phone && (
              <a
                href={`tel:${application.phone}`}
                className="flex items-center gap-1 text-slate-600 hover:underline"
              >
                <Phone className="h-3.5 w-3.5" />
                {application.phone}
              </a>
            )}
            {application.resume_path && (
              <a
                href={getResumeUrl(application.resume_path)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 items-center gap-1 text-slate-600 hover:text-brand hover:underline"
              >
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{application.resume_name}</span>
              </a>
            )}
          </div>

          {message && (
            <div className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
              <p className="break-words whitespace-pre-line">
                {expanded || !isLongMessage
                  ? message
                  : `${message.slice(0, MESSAGE_PREVIEW_LENGTH).trimEnd()}…`}
              </p>
              {isLongMessage && (
                <button
                  type="button"
                  onClick={() => setExpanded(!expanded)}
                  className="mt-1 cursor-pointer text-xs font-medium text-brand hover:underline"
                >
                  {expanded ? "Réduire" : "Lire la suite"}
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="space-y-0.5 text-xs">
              <p className="text-slate-400">
                Reçue le {formatDateTime(application.created_at)}
              </p>
              {application.status !== "PENDING" &&
                (application.user_id ? (
                  <p className="flex items-center gap-1 text-emerald-600">
                    <BellRing className="h-3.5 w-3.5" />
                    Candidat notifié sur JobBoard
                  </p>
                ) : (
                  <a
                    href={mailto}
                    className="flex items-center gap-1 text-amber-600 hover:underline"
                  >
                    <MailWarning className="h-3.5 w-3.5" />
                    Sans compte : prévenez-le par email
                  </a>
                ))}
            </div>
            <StatusActions
              status={application.status}
              onChangeStatus={onChangeStatus}
            />
          </div>
        </div>
      </div>
    </li>
  );
}

function StatusActions({
  status,
  onChangeStatus,
}: {
  status: OfferApplicationStatus;
  onChangeStatus: (status: OfferApplicationStatus) => void;
}) {
  if (status !== "PENDING") {
    return (
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onChangeStatus("PENDING")}
        className="text-slate-500"
      >
        <RotateCcw />
        Remettre en attente
      </Button>
    );
  }

  return (
    <div className="flex gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onChangeStatus("REJECTED")}
        className="text-red-600 hover:bg-red-50 hover:text-red-700"
      >
        <X />
        Refuser
      </Button>
      <Button
        type="button"
        size="sm"
        onClick={() => onChangeStatus("ACCEPTED")}
        className="bg-emerald-600 text-white hover:bg-emerald-700"
      >
        <Check />
        Retenir
      </Button>
    </div>
  );
}
