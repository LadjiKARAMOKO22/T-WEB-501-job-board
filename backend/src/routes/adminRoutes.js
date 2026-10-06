const express = require("express");
const router = express.Router();
const { getStudents, getRecruiters } = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// Toutes les routes admin nécessitent d'être connecté ET d'être ADMIN
router.use(authMiddleware, adminMiddleware);

// Routes
router.get("/students", getStudents);
router.get("/recruiters", getRecruiters);

module.exports = router;
