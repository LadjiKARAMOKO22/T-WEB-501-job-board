const offerService = require("../services/offerService");

// Liste des offres disponibles — filtres : q (mot-clé), city, contract
async function getOffers(req, res) {
  try {
    const offers = await offerService.getOffers(req.query);
    return res.status(200).json(offers);
  } catch (error) {
    console.error("Erreur getOffers :", error);
    return res.status(error.status || 500).json({ message: error.message || "Erreur serveur." });
  }
}

// Détail d'une offre ("En savoir plus")
async function getOfferById(req, res) {
  try {
    const offer = await offerService.getOfferById(req.params.id);
    return res.status(200).json(offer);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur getOfferById :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Offres publiées par le recruteur connecté (toutes, même indisponibles)
async function getMyOffers(req, res) {
  try {
    const offers = await offerService.getMyOffers(req.user.id);
    return res.status(200).json(offers);
  } catch (error) {
    console.error("Erreur getMyOffers :", error);
    return res.status(error.status || 500).json({ message: error.message || "Erreur serveur." });
  }
}

// Entreprise du recruteur connecté ({ company: null } s'il n'en a pas encore)
async function getMyCompany(req, res) {
  try {
    const company = await offerService.getMyCompany(req.user.id);
    return res.status(200).json({ company });
  } catch (error) {
    console.error("Erreur getMyCompany :", error);
    return res.status(error.status || 500).json({ message: error.message || "Erreur serveur." });
  }
}

// Création d'une offre (RECRUITER ou ADMIN)
async function createOffer(req, res) {
  try {
    const offer = await offerService.createOffer(req.user, req.body);
    return res.status(201).json(offer);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur createOffer :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la création de l'offre." });
  }
}

// Modification d'une offre (propriétaire ou ADMIN)
async function updateOffer(req, res) {
  try {
    const offer = await offerService.updateOffer(req.params.id, req.user, req.body);
    return res.status(200).json(offer);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur updateOffer :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la modification de l'offre." });
  }
}

// Suppression d'une offre (propriétaire ou ADMIN)
async function deleteOffer(req, res) {
  try {
    const result = await offerService.deleteOffer(req.params.id, req.user);
    return res.status(200).json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur deleteOffer :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la suppression de l'offre." });
  }
}

// Upload de l'image de bandeau d'une offre (RECRUITER ou ADMIN) — le chemin renvoyé est ensuite envoyé dans `image`
async function uploadOfferImage(req, res) {
  try {
    const result = offerService.uploadOfferImage(req.file);
    return res.status(201).json(result);
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur uploadOfferImage :", error);
    return res.status(500).json({ message: "Erreur serveur lors de l'envoi de l'image." });
  }
}

// Récupère une offre brute (sans jointure) pour vérifier son propriétaire (utilisé aussi par applicationController)
async function findOffer(id) {
  return await offerService.findOffer(id);
}

function canManage(user, offer) {
  return offerService.canManage(user, offer);
}

module.exports = {
  getOffers,
  getOfferById,
  getMyOffers,
  getMyCompany,
  createOffer,
  updateOffer,
  deleteOffer,
  uploadOfferImage,
  findOffer,
  canManage,
};
