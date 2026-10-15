const notificationService = require("../services/notificationService");

function handleError(res, error, context) {
  if (error.status) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(`Erreur ${context} :`, error);
  return res.status(500).json({ message: "Erreur serveur." });
}

// Dernières notifications de l'utilisateur connecté + nombre de non lues
async function getNotifications(req, res) {
  try {
    const result = await notificationService.getNotifications(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error, "getNotifications");
  }
}

async function markAsRead(req, res) {
  try {
    const result = await notificationService.markAsRead(req.params.id, req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error, "markAsRead");
  }
}

async function markAllAsRead(req, res) {
  try {
    const result = await notificationService.markAllAsRead(req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    return handleError(res, error, "markAllAsRead");
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
