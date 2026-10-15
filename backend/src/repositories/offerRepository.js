const db = require("../config/db");

// Colonnes renvoyées au front (noms attendus par normalizeOffer côté React)
const OFFER_SELECT = `
  SELECT o.id, o.title, o.description, o.image, o.level, o.city, o.zipcode, o.sector,
         o.salary_min, o.salary_max, o.isAvailable, o.contract_type, o.working_time,
         o.structure_id, o.owner_id, o.create_at AS created_at,
         s.name AS company_name, s.profile_picture AS logo
  FROM offer o
  JOIN structure s ON s.id = o.structure_id
`;

async function findOffers({ q, city, contract } = {}) {
  const conditions = ["o.isAvailable = TRUE"];
  const params = [];

  if (q) {
    conditions.push("(o.title LIKE ? OR o.description LIKE ? OR s.name LIKE ?)");
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (city) {
    conditions.push("o.city LIKE ?");
    params.push(`%${city}%`);
  }
  if (contract) {
    conditions.push("o.contract_type = ?");
    params.push(contract);
  }

  const [rows] = await db.query(
    `${OFFER_SELECT} WHERE ${conditions.join(" AND ")} ORDER BY o.create_at DESC`,
    params
  );
  return rows;
}

async function findOfferById(id) {
  const [rows] = await db.query(`${OFFER_SELECT} WHERE o.id = ?`, [id]);
  return rows[0] || null;
}

// Offres d'un recruteur avec le nombre de candidatures (total et en attente)
async function findOffersByOwnerId(ownerId) {
  const [rows] = await db.query(
    `SELECT stats.*, s.name AS company_name, s.profile_picture AS logo
     FROM (
       SELECT o.id, o.title, o.description, o.image, o.level, o.city, o.zipcode, o.sector,
              o.salary_min, o.salary_max, o.isAvailable, o.contract_type, o.working_time,
              o.structure_id, o.owner_id, o.create_at AS created_at,
              COUNT(a.id) AS applications_count,
              COALESCE(SUM(a.status = 'PENDING'), 0) AS pending_count
       FROM offer o
       LEFT JOIN application a ON a.offer_id = o.id
       WHERE o.owner_id = ?
       GROUP BY o.id
     ) stats
     JOIN structure s ON s.id = stats.structure_id
     ORDER BY stats.created_at DESC`,
    [ownerId]
  );
  return rows;
}

// Récupère une offre brute (sans jointure) pour vérifier son propriétaire
async function findOfferRawById(id) {
  const [rows] = await db.query("SELECT id, owner_id FROM offer WHERE id = ?", [id]);
  return rows[0] || null;
}

async function getUserStructureId(userId) {
  const [rows] = await db.query("SELECT structure_id FROM User WHERE id = ?", [userId]);
  return rows[0]?.structure_id || null;
}

async function createOffer(data) {
  const {
    structure_id,
    owner_id,
    title,
    description,
    image,
    level,
    city,
    zipcode,
    sector,
    salary_min,
    salary_max,
    isAvailable,
    contract_type,
    working_time,
  } = data;

  const [result] = await db.query(
    `INSERT INTO offer (structure_id, owner_id, title, description, image, level, city, zipcode, sector,
                        salary_min, salary_max, isAvailable, contract_type, working_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      structure_id,
      owner_id,
      title,
      description || null,
      image || null,
      level ? JSON.stringify(level) : null,
      city || null,
      zipcode || null,
      sector || null,
      salary_min || null,
      salary_max || null,
      isAvailable === undefined ? true : Boolean(isAvailable),
      contract_type,
      working_time || null,
    ]
  );

  return result.insertId;
}

async function updateOffer(id, updateData) {
  const editable = [
    "title", "description", "image", "level", "city", "zipcode", "sector",
    "salary_min", "salary_max", "isAvailable", "contract_type", "working_time",
  ];
  const fields = [];
  const values = [];

  for (const key of editable) {
    if (updateData[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(key === "level" ? JSON.stringify(updateData[key]) : updateData[key]);
    }
  }

  if (fields.length === 0) return false;

  values.push(id);
  const [result] = await db.query(
    `UPDATE offer SET ${fields.join(", ")} WHERE id = ?`,
    values
  );
  return result.affectedRows > 0;
}

async function deleteOffer(id) {
  const [result] = await db.query("DELETE FROM offer WHERE id = ?", [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findOffers,
  findOfferById,
  findOffersByOwnerId,
  findOfferRawById,
  getUserStructureId,
  createOffer,
  updateOffer,
  deleteOffer,
};
