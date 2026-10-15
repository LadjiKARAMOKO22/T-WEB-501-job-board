const db = require("../config/db");

// Entreprise à laquelle est rattaché un utilisateur (null si aucune)
async function findStructureByUserId(userId) {
  const [rows] = await db.query(
    `SELECT s.id, s.name, s.city, s.sector, s.profile_picture AS logo
     FROM User u
     JOIN structure s ON s.id = u.structure_id
     WHERE u.id = ?`,
    [userId]
  );
  return rows[0] || null;
}

// Crée une entreprise et la rattache à l'utilisateur (premier dépôt d'offre d'un recruteur)
async function createStructureForUser(userId, { name, city, sector }) {
  const [result] = await db.query(
    "INSERT INTO structure (name, city, sector) VALUES (?, ?, ?)",
    [name, city || null, sector || null]
  );
  await db.query("UPDATE User SET structure_id = ? WHERE id = ?", [result.insertId, userId]);
  return result.insertId;
}

module.exports = {
  findStructureByUserId,
  createStructureForUser,
};
