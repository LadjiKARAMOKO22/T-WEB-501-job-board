const express = require("express");
const router = express.Router();
const {
  getOffers,
  getOfferById,
  getMyOffers,
  getMyCompany,
  createOffer,
  updateOffer,
  deleteOffer,
} = require("../controllers/offerController");
const authMiddleware = require("../middlewares/authMiddleware");
const requireRole = require("../middlewares/roleMiddleware");

const recruiterOnly = [authMiddleware, requireRole("RECRUITER", "ADMIN")];

// Routes protégées (déclarées avant /:id pour que "mine" ne soit pas pris pour un id)
router.get("/mine", ...recruiterOnly, getMyOffers);
router.get("/mine/company", ...recruiterOnly, getMyCompany);
router.post("/", ...recruiterOnly, createOffer);
router.patch("/:id", ...recruiterOnly, updateOffer);
router.delete("/:id", ...recruiterOnly, deleteOffer);

// Routes publiques
router.get("/", getOffers);
router.get("/:id", getOfferById);

module.exports = router;
