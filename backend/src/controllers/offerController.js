const db = require("../config/db");

const CONTRACT_TYPES = ["CDI", "CDD", "ALT", "STAGE"];

// Colonnes renvoyées au front (noms attendus par normalizeOffer côté React)
const OFFER_SELECT = `
  SELECT o.id, o.title, o.description, o.image, o.level, o.city, o.zipcode, o.sector,
         o.salary_min, o.salary_max, o.isAvailable, o.contract_type, o.working_time,
         o.structure_id, o.owner_id, o.create_at AS created_at,
         s.name AS company_name, s.profile_picture AS logo
  FROM offer o
  JOIN structure s ON s.id = o.structure_id
`;

// Construit le texte du salaire à partir de salary_min / salary_max
function formatSalary(min, max) {
  const fmt = (n) => Number(n).toLocaleString("fr-FR");
  if (min && max) return min === max ? `${fmt(min)} €` : `${fmt(min)} - ${fmt(max)} €`;
  if (min) return `À partir de ${fmt(min)} €`;
  if (max) return `Jusqu'à ${fmt(max)} €`;
  return "";
}

function toOfferResponse(row) {
  return { ...row, isAvailable: Boolean(row.isAvailable), salary: formatSalary(row.salary_min, row.salary_max) };
}

// Récupère une offre brute (sans jointure) pour vérifier son propriétaire
async function findOffer(id) {
  const [rows] = await db.query("SELECT id, owner_id FROM offer WHERE id = ?", [id]);
  return rows[0];
}

function canManage(user, offer) {
  return user.role === "ADMIN" || offer.owner_id === user.id;
}

// Liste des offres disponibles — filtres : q (mot-clé), city, contract
async function getOffers(req, res) {
  try {
    const { q, city, contract } = req.query;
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

    return res.status(200).json(rows.map(toOfferResponse));
  } catch (error) {
    console.error("Erreur getOffers :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Détail d'une offre ("En savoir plus")
async function getOfferById(req, res) {
  try {
    const [rows] = await db.query(`${OFFER_SELECT} WHERE o.id = ?`, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Offre non trouvée." });
    }

    return res.status(200).json(toOfferResponse(rows[0]));
  } catch (error) {
    console.error("Erreur getOfferById :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Offres publiées par le recruteur connecté (toutes, même indisponibles)
async function getMyOffers(req, res) {
  try {
    const [rows] = await db.query(`${OFFER_SELECT} WHERE o.owner_id = ? ORDER BY o.create_at DESC`, [req.user.id]);
    return res.status(200).json(rows.map(toOfferResponse));
  } catch (error) {
    console.error("Erreur getMyOffers :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Création d'une offre (RECRUITER ou ADMIN)
async function createOffer(req, res) {
  try {
    const {
      title, description, image, level, city, zipcode, sector,
      salary_min, salary_max, contract_type, working_time, structure_id,
    } = req.body;

    if (!title || !contract_type) {
      return res.status(400).json({ message: "Le titre et le type de contrat sont obligatoires." });
    }
    if (!CONTRACT_TYPES.includes(contract_type)) {
      return res.status(400).json({ message: `Type de contrat invalide (${CONTRACT_TYPES.join(", ")}).` });
    }

    // Par défaut, l'offre est rattachée à la structure du recruteur
    const [users] = await db.query("SELECT structure_id FROM User WHERE id = ?", [req.user.id]);
    const structureId = structure_id || users[0]?.structure_id;
    if (!structureId) {
      return res.status(400).json({ message: "Aucune entreprise associée : précisez structure_id." });
    }

    const [result] = await db.query(
      `INSERT INTO offer (structure_id, owner_id, title, description, image, level, city, zipcode, sector,
                          salary_min, salary_max, contract_type, working_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        structureId, req.user.id, title.trim(), description || null, image || null,
        level ? JSON.stringify(level) : null, city || null, zipcode || null, sector || null,
        salary_min || null, salary_max || null, contract_type, working_time || null,
      ]
    );

    const [rows] = await db.query(`${OFFER_SELECT} WHERE o.id = ?`, [result.insertId]);
    return res.status(201).json(toOfferResponse(rows[0]));
  } catch (error) {
    console.error("Erreur createOffer :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la création de l'offre." });
  }
}

// Modification d'une offre (propriétaire ou ADMIN)
async function updateOffer(req, res) {
  try {
    const offer = await findOffer(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: "Offre non trouvée." });
    }
    if (!canManage(req.user, offer)) {
      return res.status(403).json({ message: "Vous ne pouvez modifier que vos propres offres." });
    }

    const editable = [
      "title", "description", "image", "level", "city", "zipcode", "sector",
      "salary_min", "salary_max", "isAvailable", "contract_type", "working_time",
    ];
    const fields = editable.filter((key) => req.body[key] !== undefined);

    if (fields.length === 0) {
      return res.status(400).json({ message: "Aucun champ à mettre à jour." });
    }
    if (req.body.contract_type && !CONTRACT_TYPES.includes(req.body.contract_type)) {
      return res.status(400).json({ message: `Type de contrat invalide (${CONTRACT_TYPES.join(", ")}).` });
    }

    const values = fields.map((key) => (key === "level" ? JSON.stringify(req.body.level) : req.body[key]));
    await db.query(
      `UPDATE offer SET ${fields.map((key) => `${key} = ?`).join(", ")} WHERE id = ?`,
      [...values, req.params.id]
    );

    const [rows] = await db.query(`${OFFER_SELECT} WHERE o.id = ?`, [req.params.id]);
    return res.status(200).json(toOfferResponse(rows[0]));
  } catch (error) {
    console.error("Erreur updateOffer :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la modification de l'offre." });
  }
}

// Suppression d'une offre (propriétaire ou ADMIN)
async function deleteOffer(req, res) {
  try {
    const offer = await findOffer(req.params.id);
    if (!offer) {
      return res.status(404).json({ message: "Offre non trouvée." });
    }
    if (!canManage(req.user, offer)) {
      return res.status(403).json({ message: "Vous ne pouvez supprimer que vos propres offres." });
    }

    await db.query("DELETE FROM offer WHERE id = ?", [req.params.id]);
    return res.status(200).json({ message: "Offre supprimée." });
  } catch (error) {
    console.error("Erreur deleteOffer :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la suppression de l'offre." });
  }
}

module.exports = {
  getOffers,
  getOfferById,
  getMyOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  findOffer,
  canManage,
};
