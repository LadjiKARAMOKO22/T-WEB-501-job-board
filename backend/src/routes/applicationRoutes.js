const express = require("express");
const router = express.Router();
const {
  createApplication,
  getMyApplications,
  getOfferApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");
const authMiddleware = require("../middlewares/authMiddleware");
const requireRole = require("../middlewares/roleMiddleware");

// Postuler : réservé aux candidats connectés
router.post("/", authMiddleware, requireRole("STUDENT"), createApplication);

// Candidatures de l'utilisateur connecté
router.get("/me", authMiddleware, getMyApplications);

// Gestion des candidatures reçues (recruteur propriétaire ou admin)
router.get("/offer/:offerId", authMiddleware, requireRole("RECRUITER", "ADMIN"), getOfferApplications);
router.patch("/:id/status", authMiddleware, requireRole("RECRUITER", "ADMIN"), updateApplicationStatus);

module.exports = router;
