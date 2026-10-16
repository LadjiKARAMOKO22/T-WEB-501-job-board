const offerRepository = require("../repositories/offerRepository");
const structureRepository = require("../repositories/structureRepository");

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

// Le salaire minimum ne peut pas dépasser le maximum (valeurs vides ignorées)
function validateSalaryRange(min, max) {
  const hasMin = min !== undefined && min !== null && min !== "";
  const hasMax = max !== undefined && max !== null && max !== "";
  if ((hasMin && Number(min) < 0) || (hasMax && Number(max) < 0)) {
    const error = new Error("Le salaire ne peut pas être négatif.");
    error.status = 400;
    throw error;
  }
  if (hasMin && hasMax && Number(min) > Number(max)) {
    const error = new Error("Le salaire minimum doit être inférieur ou égal au maximum.");
    error.status = 400;
    throw error;
  }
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

// Offres publiées par le recruteur connecté (toutes, même indisponibles) + compteurs de candidatures
async function getMyOffers(userId) {
  const rows = await offerRepository.findOffersByOwnerId(userId);
  return rows.map((row) => ({
    ...toOfferResponse(row),
    applications_count: Number(row.applications_count),
    pending_count: Number(row.pending_count),
  }));
}

// Entreprise du recruteur connecté (null s'il n'en a pas encore)
async function getMyCompany(userId) {
  return await structureRepository.findStructureByUserId(userId);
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
    isAvailable,
    contract_type,
    working_time,
    structure_id,
    company_name,
  } = data;

  if (!title?.trim() || !contract_type) {
    const error = new Error("Le titre et le type de contrat sont obligatoires.");
    error.status = 400;
    throw error;
  }

  if (!CONTRACT_TYPES.includes(contract_type)) {
    const error = new Error(`Type de contrat invalide (${CONTRACT_TYPES.join(", ")}).`);
    error.status = 400;
    throw error;
  }

  validateSalaryRange(salary_min, salary_max);

  // L'offre est rattachée à la structure du recruteur ; seul un ADMIN peut en cibler une autre
  let structureId =
    (user.role === "ADMIN" && structure_id) || (await offerRepository.getUserStructureId(user.id));

  // Premier dépôt : le recruteur crée son entreprise en même temps que son offre
  if (!structureId && company_name?.trim()) {
    structureId = await structureRepository.createStructureForUser(user.id, {
      name: company_name.trim(),
      city,
      sector,
    });
  }

  if (!structureId) {
    const error = new Error("Aucune entreprise associée : renseignez le nom de votre entreprise.");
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
    isAvailable,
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

  if (data.title !== undefined && !String(data.title).trim()) {
    const error = new Error("Le titre est obligatoire.");
    error.status = 400;
    throw error;
  }

  validateSalaryRange(data.salary_min, data.salary_max);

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

// Image de bandeau envoyée par le recruteur : renvoie le chemin public à enregistrer dans offer.image
function uploadOfferImage(file) {
  if (!file) {
    const error = new Error("Aucune image reçue.");
    error.status = 400;
    throw error;
  }
  return { image: `/uploads/${file.filename}` };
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
  getMyCompany,
  createOffer,
  updateOffer,
  deleteOffer,
  uploadOfferImage,
};
