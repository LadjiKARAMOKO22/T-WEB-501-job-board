import { CircleCheck, CircleX, Hourglass } from "lucide-react";
import { cn } from "cn";
import { applicationStatusClass } from "../lib/formatters";
import type { OfferApplicationStatus } from "../types";

const CONTENT: Record<
  OfferApplicationStatus,
  { label: string; icon: typeof CircleCheck }
> = {
  PENDING: { label: "Candidature envoyée", icon: Hourglass },
  ACCEPTED: { label: "Candidature acceptée", icon: CircleCheck },
  REJECTED: { label: "Candidature refusée", icon: CircleX },
};

interface ApplicationStatusBadgeProps {
  status: OfferApplicationStatus;
  className?: string;
}

// Remplace le bouton « Postuler » quand l'utilisateur a déjà postulé à l'offre
export default function ApplicationStatusBadge({
  status,
  className,
}: ApplicationStatusBadgeProps) {
  const { label, icon: Icon } = CONTENT[status];

  return (
    <span
      className={cn(
        "flex items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold",
        applicationStatusClass[status],
        className,
      )}
    >
      <Icon size={16} />
      {label}
    </span>
  );
}
