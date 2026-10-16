const db = require("../config/db");

async function findUserByEmail(email) {
  const [rows] = await db.query("SELECT * FROM User WHERE email = ?", [
    email.toLowerCase().trim(),
  ]);
  return rows[0] || null;
}

async function checkEmailExists(email) {
  const [rows] = await db.query("SELECT id FROM User WHERE email = ?", [
    email.toLowerCase().trim(),
  ]);
  return rows.length > 0;
}

async function createUser(userData) {
  const { firstname, lastname, email, hashedPassword, role, phone, address } =
    userData;
  const [result] = await db.query(
    `INSERT INTO User (firstname, lastname, email, password, role, phone, address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      firstname.trim(),
      lastname.trim(),
      email.toLowerCase().trim(),
      hashedPassword,
      role,
      phone || null,
      address || null,
    ],
  );
  return result.insertId;
}

async function findUserById(id) {
  const [rows] = await db.query(
    "SELECT id, firstname, lastname, email, role, phone, address, profile_picture, create_at FROM User WHERE id = ?",
    [id],
  );
  return rows[0] || null;
}

async function findUserPasswordById(id) {
  const [rows] = await db.query("SELECT password FROM User WHERE id = ?", [id]);
  return rows[0] || null;
}

async function findUsersByRole(role) {
  const [rows] = await db.query(
    `SELECT id, firstname, lastname, email, role, phone, create_at as date, banned_until, ban_reason FROM User WHERE role = ? ORDER BY create_at DESC`,
    [role],
  );
  return rows;
}

async function findUsersByRoles(roles) {
  const placeholders = roles.map(() => "?").join(", ");
  const [rows] = await db.query(
    `SELECT id, firstname, lastname, email, role, phone, create_at as date, banned_until, ban_reason FROM User WHERE role IN (${placeholders}) ORDER BY create_at DESC`,
    roles,
  );
  return rows;
}

// Colonnes modifiables via updateUser. Les noms de colonnes ne pouvant pas être
// paramétrés en SQL, toute clé absente de cette liste est ignorée.
// Le rôle passe uniquement par promoteUser / demoteUser.
const UPDATABLE_COLUMNS = new Set([
  "firstname",
  "lastname",
  "email",
  "phone",
  "address",
  "profile_picture",
  "password",
  "banned_until",
  "ban_reason",
]);

async function updateUser(id, updateData) {
  const fields = [];
  const values = [];

  for (const [key, value] of Object.entries(updateData)) {
    if (UPDATABLE_COLUMNS.has(key) && value !== undefined) {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }

  if (fields.length === 0) return false;

  values.push(id);

  const query = `UPDATE User SET ${fields.join(", ")} WHERE id = ?`;
  const [result] = await db.query(query, values);
  return result.affectedRows > 0;
}

async function promoteUser(id) {
  const [result] = await db.query(
    "UPDATE User SET role = 'ADMIN' WHERE id = ? AND role <> 'ADMIN'",
    [id],
  );
  return result.affectedRows > 0;
}

async function demoteUser(id) {
  const [result] = await db.query(
    "UPDATE User SET role = 'STUDENT' WHERE id = ? AND role = 'ADMIN'",
    [id],
  );
  return result.affectedRows > 0;
}

async function deleteUser(id) {
  const [result] = await db.query("DELETE FROM User WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findUserByEmail,
  checkEmailExists,
  createUser,
  findUserById,
  findUserPasswordById,
  findUsersByRole,
  findUsersByRoles,
  updateUser,
  promoteUser,
  demoteUser,
  deleteUser,
};
