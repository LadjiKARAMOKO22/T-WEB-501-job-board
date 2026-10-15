import { formatRelativeTime } from "@/lib/formatters";
import { cn } from "cn";
import type { AppNotification } from "../../types";
import { NOTIFICATION_CONTENT } from "./notificationContent";

export function NotificationItem({
  notification,
}: {
  notification: AppNotification;
}) {
  const content = NOTIFICATION_CONTENT[notification.type];
  if (!content) return null;
  const Icon = content.icon;

  return (
    <div className="flex w-full items-start gap-3">
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-full",
          content.iconClassName,
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <p
          className={cn(
            "text-sm",
            notification.is_read
              ? "font-medium text-slate-700"
              : "font-semibold text-slate-900",
          )}
        >
          {content.title}
        </p>
        <p className="line-clamp-2 text-xs leading-5 text-slate-500">
          {content.message(notification)}
        </p>
        <p className="text-xs text-slate-400">
          {formatRelativeTime(notification.created_at)}
        </p>
      </div>
      {!notification.is_read && (
        <span
          className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"
          aria-label="Non lue"
        />
      )}
    </div>
  );
}
