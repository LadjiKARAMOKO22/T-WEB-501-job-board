const notificationRepository = require("../repositories/notificationRepository");
const userRepository = require("../repositories/userRepository");

const NOTIFICATIONS_LIMIT = 20;

// Statut de candidature → type de notification envoyée au candidat
const APPLICATION_STATUS_NOTIFICATIONS = {
  ACCEPTED: "APPLICATION_ACCEPTED",
  REJECTED: "APPLICATION_REJECTED",
};

// Compte du candidat : lié à la candidature, ou retrouvé par l'email saisi en postulant
async function findApplicantId(application) {
  if (application.user_id) return application.user_id;
  const user = await userRepository.findUserByEmail(application.email);
  return user?.id || null;
}

/**
 * Prévient le candidat d'une décision du recruteur.
 * Les notifications d'un statut précédent sont remplacées : le candidat ne voit que
 * la décision en vigueur, et un retour « en attente » (erreur de clic) n'en laisse aucune.
 * Renvoie true si un candidat inscrit a été notifié.
 */
async function notifyApplicationStatusChange(application, status) {
  await notificationRepository.deleteByApplicationId(application.id);

  const type = APPLICATION_STATUS_NOTIFICATIONS[status];
  if (!type) return false;

  const userId = await findApplicantId(application);
  if (!userId) return false;

  await notificationRepository.createNotification({
    userId,
    applicationId: application.id,
    type,
  });
  return true;
}

async function getNotifications(userId) {
  const [rows, unreadCount] = await Promise.all([
    notificationRepository.findNotificationsByUserId(userId, NOTIFICATIONS_LIMIT),
    notificationRepository.countUnreadByUserId(userId),
  ]);
  return {
    notifications: rows.map((row) => ({ ...row, is_read: Boolean(row.is_read) })),
    unread_count: unreadCount,
  };
}

async function markAsRead(id, userId) {
  const updated = await notificationRepository.markAsRead(id, userId);
  if (!updated) {
    const error = new Error("Notification non trouvée.");
    error.status = 404;
    throw error;
  }
  return { id: Number(id), is_read: true };
}

async function markAllAsRead(userId) {
  await notificationRepository.markAllAsRead(userId);
  return { message: "Toutes les notifications sont lues." };
}

module.exports = {
  notifyApplicationStatusChange,
  getNotifications,
  markAsRead,
  markAllAsRead,
};
