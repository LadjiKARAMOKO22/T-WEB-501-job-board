import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { notificationApi } from "../api/notificationApi";
import { queryKeys } from "../lib/queryKeys";
import type { AppNotification, NotificationsResponse } from "../types";

const POLLING_INTERVAL = 30_000;
const queryKey = queryKeys.notifications.all;

/**
 * Notifications de l'utilisateur connecté, rafraîchies toutes les 30 s
 * et au retour sur l'onglet. À la réception d'une nouvelle notification,
 * la liste « Mes candidatures » est invalidée pour afficher le nouveau statut.
 * À monter uniquement pour un utilisateur qui postule (voir canApplyToOffers).
 */
export function useNotifications() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey,
    queryFn: async () => {
      const previous =
        queryClient.getQueryData<NotificationsResponse>(queryKey);
      const data = await notificationApi.getNotifications();
      if (
        previous &&
        data.notifications[0]?.id !== previous.notifications[0]?.id
      ) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.applications.mine(),
        });
      }
      return data;
    },
    staleTime: POLLING_INTERVAL,
    refetchInterval: POLLING_INTERVAL,
    refetchOnWindowFocus: true,
  });
}

/**
 * Mutation « marquer comme lu » avec mise à jour optimiste du cache :
 * le badge se met à jour immédiatement et revient en arrière en cas d'erreur.
 */
function useOptimisticNotificationsMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  /** "all" : toutes les notifications, y compris celles non chargées */
  target:
    "all" | ((notification: AppNotification, variables: TVariables) => boolean),
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onMutate: async (variables: TVariables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous =
        queryClient.getQueryData<NotificationsResponse>(queryKey);
      markReadInCache(
        queryClient,
        target === "all"
          ? "all"
          : (notification) => target(notification, variables),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
}

function markReadInCache(
  queryClient: QueryClient,
  target: "all" | ((notification: AppNotification) => boolean),
) {
  const isTarget = target === "all" ? () => true : target;
  queryClient.setQueryData<NotificationsResponse>(queryKey, (current) => {
    if (!current) return current;
    const notifications = current.notifications.map((notification) =>
      isTarget(notification)
        ? { ...notification, is_read: true }
        : notification,
    );
    const marked = current.notifications.filter(
      (notification) => !notification.is_read && isTarget(notification),
    ).length;
    return {
      notifications,
      unread_count:
        target === "all" ? 0 : Math.max(0, current.unread_count - marked),
    };
  });
}

export function useMarkNotificationRead() {
  return useOptimisticNotificationsMutation(
    (id: number) => notificationApi.markAsRead(id),
    (notification, id) => notification.id === id,
  );
}

export function useMarkAllNotificationsRead() {
  return useOptimisticNotificationsMutation(
    () => notificationApi.markAllAsRead(),
    "all",
  );
}
