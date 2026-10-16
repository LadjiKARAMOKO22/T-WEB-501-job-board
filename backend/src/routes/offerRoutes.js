const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const {
  getOffers,
  getOfferById,
  getMyOffers,
  getMyCompany,
  createOffer,
  updateOffer,
  deleteOffer,
  uploadOfferImage,
} = require("../controllers/offerController");
const authMiddleware = require("../middlewares/authMiddleware");
const requireRole = require("../middlewares/roleMiddleware");

const recruiterOnly = [authMiddleware, requireRole("RECRUITER", "ADMIN")];

// Configuration du stockage Multer pour les images de bandeau des offres
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "offer-image-" + uniqueSuffix + path.extname(file.originalname).toLowerCase());
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Limite de 5 Mo
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Seules les images sont autorisées (jpeg, jpg, png, webp)."));
  },
});

// Middleware personnalisé pour intercepter proprement les erreurs Multer
const handleOfferImageUpload = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "L'image dépasse la taille maximale autorisée (5 Mo)." });
      }
      return res.status(400).json({ message: `Erreur d'import : ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

// Routes protégées (déclarées avant /:id pour que "mine" ne soit pas pris pour un id)
router.get("/mine", ...recruiterOnly, getMyOffers);
router.get("/mine/company", ...recruiterOnly, getMyCompany);
router.post("/images", ...recruiterOnly, handleOfferImageUpload, uploadOfferImage);
router.post("/", ...recruiterOnly, createOffer);
router.patch("/:id", ...recruiterOnly, updateOffer);
router.delete("/:id", ...recruiterOnly, deleteOffer);

// Routes publiques
router.get("/", getOffers);
router.get("/:id", getOfferById);

module.exports = router;
