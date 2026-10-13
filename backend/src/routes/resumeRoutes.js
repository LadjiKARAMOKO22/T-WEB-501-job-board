const express = require("express");
const multer = require("multer");
const path = require("path");
const resumeController = require("../controllers/resumeController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Configuration du stockage Multer pour les CVs
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "cv-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // Limite de 10 Mo
  fileFilter: (req, file, cb) => {
    const isPdfExt = path.extname(file.originalname).toLowerCase() === ".pdf";
    const isPdfMime = file.mimetype === "application/pdf";

    if (isPdfExt && isPdfMime) {
      return cb(null, true);
    }

    cb(new Error("Seuls les fichiers au format PDF sont autorisés."));
  },
});

// Middleware personnalisé pour intercepter proprement les erreurs Multer
const handleResumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "Le fichier dépasse la taille maximale autorisée (10 Mo)." });
      }
      return res.status(400).json({ message: `Erreur d'import : ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

router.get("/", authMiddleware, resumeController.getMyResumes);
router.post("/", authMiddleware, handleResumeUpload, resumeController.uploadResume);
router.delete("/:id", authMiddleware, resumeController.deleteResume);

module.exports = router;
