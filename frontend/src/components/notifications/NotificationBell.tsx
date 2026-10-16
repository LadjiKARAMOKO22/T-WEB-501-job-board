import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, BellOff, CheckCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "../../hooks";
import type { AppNotification } from "../../types";
import { getNotificationLink } from "./notificationContent";
import { NotificationItem } from "./NotificationItem";

/** Cloche de la navbar : badge des non lues + liste déroulante des notifications */
export function NotificationBell() {
  const navigate = useNavigate();
  const { data } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const notifications = data?.notifications ?? [];
  const unreadCount = data?.unread_count ?? 0;

  const openNotification = (notification: AppNotification) => {
    if (!notification.is_read) markRead.mutate(notification.id);
    navigate(getNotificationLink(notification));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative text-slate-600 hover:text-brand"
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} non lue${unreadCount > 1 ? "s" : ""})`
                : "Notifications"
            }
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] leading-none font-bold text-white ring-2 ring-white">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="font-semibold text-slate-900">Notifications</p>
          {unreadCount > 0 && (
            <DropdownMenuItem
              closeOnClick={false}
              onClick={() => markAllRead.mutate(undefined)}
              className="cursor-pointer gap-1 px-2 text-xs font-medium text-brand"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Tout marquer comme lu
            </DropdownMenuItem>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />

        {notifications.length > 0 ? (
          <div className="max-h-96 overflow-y-auto p-1">
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                onClick={() => openNotification(notification)}
                className={
                  notification.is_read
                    ? "cursor-pointer rounded-lg p-3"
                    : "cursor-pointer rounded-lg bg-brand-light/50 p-3"
                }
              >
                <NotificationItem notification={notification} />
              </DropdownMenuItem>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-400">
              <BellOff className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium text-slate-900">
              Aucune notification
            </p>
            <p className="text-xs text-slate-500">
              Vous serez prévenu ici dès qu'un recruteur répondra à vos
              candidatures.
            </p>
          </div>
        )}

        <DropdownMenuSeparator className="m-0" />
        <DropdownMenuItem
          render={<Link to="/profile?tab=applications" />}
          className="cursor-pointer justify-center rounded-none py-2.5 text-sm font-medium text-slate-600"
        >
          Voir mes candidatures
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
