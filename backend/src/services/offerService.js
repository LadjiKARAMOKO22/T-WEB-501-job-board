const offerRepository = require("../repositories/offerRepository");

const CONTRACT_TYPES = ["CDI", "CDD", "ALT", "STAGE"];

// Construit le texte du salaire à partir de salary_min / salary_max
function formatSalary(min, max) {
  const fmt = (n) => Number(n).toLocaleString("fr-FR");
  if (min && max) return min === max ? `${fmt(min)} €` : `${fmt(min)} - ${fmt(max)} €`;
  if (min) return `À partir de ${fmt(min)} €`;
  if (max) return `Jusqu'à ${fmt(max)} €`;
  return "";
}

function toOfferResponse(row) {
  if (!row) return null;
  return {
    ...row,
    isAvailable: Boolean(row.isAvailable),
    salary: formatSalary(row.salary_min, row.salary_max),
  };
}

function canManage(user, offer) {
  if (!user || !offer) return false;
  return user.role === "ADMIN" || offer.owner_id === user.id;
}

// Récupère une offre brute (sans jointure) pour vérifier son propriétaire
async function findOffer(id) {
  return await offerRepository.findOfferRawById(id);
}

// Liste des offres disponibles — filtres : q (mot-clé), city, contract
async function getOffers(filters = {}) {
  const rows = await offerRepository.findOffers(filters);
  return rows.map(toOfferResponse);
}

// Détail d'une offre ("En savoir plus")
async function getOfferById(id) {
  const offer = await offerRepository.findOfferById(id);
  if (!offer) {
    const error = new Error("Offre non trouvée.");
    error.status = 404;
    throw error;
  }
  return toOfferResponse(offer);
}

// Offres publiées par le recruteur connecté (toutes, même indisponibles)
async function getMyOffers(userId) {
  const rows = await offerRepository.findOffersByOwnerId(userId);
  return rows.map(toOfferResponse);
}

// Création d'une offre (RECRUITER ou ADMIN)
async function createOffer(user, data) {
  const {
    title,
    description,
    image,
    level,
    city,
    zipcode,
    sector,
    salary_min,
    salary_max,
    contract_type,
    working_time,
    structure_id,
  } = data;

  if (!title || !contract_type) {
    const error = new Error("Le titre et le type de contrat sont obligatoires.");
    error.status = 400;
    throw error;
  }

  if (!CONTRACT_TYPES.includes(contract_type)) {
    const error = new Error(`Type de contrat invalide (${CONTRACT_TYPES.join(", ")}).`);
    error.status = 400;
    throw error;
  }

  // Par défaut, l'offre est rattachée à la structure du recruteur
  const defaultStructureId = await offerRepository.getUserStructureId(user.id);
  const structureId = structure_id || defaultStructureId;
  if (!structureId) {
    const error = new Error("Aucune entreprise associée : précisez structure_id.");
    error.status = 400;
    throw error;
  }

  const insertId = await offerRepository.createOffer({
    structure_id: structureId,
    owner_id: user.id,
    title: title.trim(),
    description,
    image,
    level,
    city,
    zipcode,
    sector,
    salary_min,
    salary_max,
    contract_type,
    working_time,
  });

  const createdOffer = await offerRepository.findOfferById(insertId);
  return toOfferResponse(createdOffer);
}

// Modification d'une offre (propriétaire ou ADMIN)
async function updateOffer(id, user, data) {
  const offer = await findOffer(id);
  if (!offer) {
    const error = new Error("Offre non trouvée.");
    error.status = 404;
    throw error;
  }

  if (!canManage(user, offer)) {
    const error = new Error("Vous ne pouvez modifier que vos propres offres.");
    error.status = 403;
    throw error;
  }

  const editable = [
    "title", "description", "image", "level", "city", "zipcode", "sector",
    "salary_min", "salary_max", "isAvailable", "contract_type", "working_time",
  ];
  const fields = editable.filter((key) => data[key] !== undefined);

  if (fields.length === 0) {
    const error = new Error("Aucun champ à mettre à jour.");
    error.status = 400;
    throw error;
  }

  if (data.contract_type && !CONTRACT_TYPES.includes(data.contract_type)) {
    const error = new Error(`Type de contrat invalide (${CONTRACT_TYPES.join(", ")}).`);
    error.status = 400;
    throw error;
  }

  await offerRepository.updateOffer(id, data);
  const updatedOffer = await offerRepository.findOfferById(id);
  return toOfferResponse(updatedOffer);
}

// Suppression d'une offre (propriétaire ou ADMIN)
async function deleteOffer(id, user) {
  const offer = await findOffer(id);
  if (!offer) {
    const error = new Error("Offre non trouvée.");
    error.status = 404;
    throw error;
  }

  if (!canManage(user, offer)) {
    const error = new Error("Vous ne pouvez supprimer que vos propres offres.");
    error.status = 403;
    throw error;
  }

  await offerRepository.deleteOffer(id);
  return { message: "Offre supprimée." };
}

module.exports = {
  CONTRACT_TYPES,
  formatSalary,
  toOfferResponse,
  canManage,
  findOffer,
  getOffers,
  getOfferById,
  getMyOffers,
  createOffer,
  updateOffer,
  deleteOffer,
};
