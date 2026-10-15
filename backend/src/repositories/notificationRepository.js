const db = require("../config/db");

// Le titre de l'offre et l'entreprise sont joints à la lecture (toujours à jour)
async function findNotificationsByUserId(userId, limit) {
  const [rows] = await db.query(
    `SELECT n.id, n.type, n.is_read, n.created_at, n.application_id,
            a.offer_id, o.title AS offer_title, s.name AS company_name
     FROM notification n
     JOIN application a ON a.id = n.application_id
     JOIN offer o ON o.id = a.offer_id
     JOIN structure s ON s.id = o.structure_id
     WHERE n.user_id = ?
     ORDER BY n.created_at DESC, n.id DESC
     LIMIT ?`,
    [userId, limit]
  );
  return rows;
}

async function countUnreadByUserId(userId) {
  const [rows] = await db.query(
    "SELECT COUNT(*) AS total FROM notification WHERE user_id = ? AND is_read = FALSE",
    [userId]
  );
  return Number(rows[0].total);
}

async function createNotification({ userId, applicationId, type }) {
  const [result] = await db.query(
    "INSERT INTO notification (user_id, application_id, type) VALUES (?, ?, ?)",
    [userId, applicationId, type]
  );
  return result.insertId;
}

// Retire les notifications d'une candidature (devenues obsolètes après un changement de statut)
async function deleteByApplicationId(applicationId) {
  await db.query("DELETE FROM notification WHERE application_id = ?", [applicationId]);
}

async function markAsRead(id, userId) {
  const [result] = await db.query(
    "UPDATE notification SET is_read = TRUE WHERE id = ? AND user_id = ?",
    [id, userId]
  );
  return result.affectedRows > 0;
}

async function markAllAsRead(userId) {
  await db.query(
    "UPDATE notification SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE",
    [userId]
  );
}

module.exports = {
  findNotificationsByUserId,
  countUnreadByUserId,
  createNotification,
  deleteByApplicationId,
  markAsRead,
  markAllAsRead,
};
