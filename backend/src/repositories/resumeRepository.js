const db = require("../config/db");

async function createResume({ userId, originalName, filePath, fileSize }) {
  const [result] = await db.query(
    `INSERT INTO resume (user_id, original_name, file_path, file_size)
     VALUES (?, ?, ?, ?)`,
    [userId, originalName, filePath, fileSize]
  );

  return {
    id: result.insertId,
    user_id: userId,
    original_name: originalName,
    file_path: filePath,
    file_size: fileSize,
    created_at: new Date(),
  };
}

async function findResumesByUserId(userId) {
  const [rows] = await db.query(
    `SELECT id, user_id, original_name, file_path, file_size, created_at
     FROM resume
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
}

async function findResumeByIdAndUserId(id, userId) {
  const [rows] = await db.query(
    `SELECT id, user_id, original_name, file_path, file_size, created_at
     FROM resume
     WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return rows[0] || null;
}

async function deleteResume(id, userId) {
  const [result] = await db.query(
    `DELETE FROM resume WHERE id = ? AND user_id = ?`,
    [id, userId]
  );
  return result.affectedRows > 0;
}

async function countResumesByUserId(userId) {
  const [rows] = await db.query(
    `SELECT COUNT(*) as count FROM resume WHERE user_id = ?`,
    [userId]
  );
  return rows[0]?.count || 0;
}

module.exports = {
  createResume,
  findResumesByUserId,
  findResumeByIdAndUserId,
  countResumesByUserId,
  deleteResume,
};
