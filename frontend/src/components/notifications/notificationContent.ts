import { CheckCircle2, XCircle, type LucideIcon } from "lucide-react";
import type { AppNotification, NotificationType } from "../../types";

interface NotificationContent {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  message: (notification: AppNotification) => string;
}

/** Rendu de chaque type de notification (ajouter un type = ajouter une entrée) */
export const NOTIFICATION_CONTENT: Record<
  NotificationType,
  NotificationContent
> = {
  APPLICATION_ACCEPTED: {
    icon: CheckCircle2,
    iconClassName: "bg-emerald-50 text-emerald-600",
    title: "Candidature retenue",
    message: ({ company_name, offer_title }) =>
      `Bonne nouvelle ! ${company_name} a retenu votre candidature pour « ${offer_title} ». Le recruteur va vous contacter.`,
  },
  APPLICATION_REJECTED: {
    icon: XCircle,
    iconClassName: "bg-slate-100 text-slate-500",
    title: "Candidature non retenue",
    message: ({ company_name, offer_title }) =>
      `${company_name} n'a pas donné suite à votre candidature pour « ${offer_title} ».`,
  },
};

/** Lien vers la candidature concernée dans le profil */
export const getNotificationLink = (notification: AppNotification) =>
  `/profile?tab=applications&application=${notification.application_id}`;
