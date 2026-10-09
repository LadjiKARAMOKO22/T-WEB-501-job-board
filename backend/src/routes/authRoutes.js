const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");

// Routes publiques
router.post("/register", register);
router.post("/login", login);

// Route protégée
router.get("/me", authMiddleware, getMe);

module.exports = router;
