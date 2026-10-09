const authService = require("../services/authService");
const { validateRegisterInput, validateLoginInput } = require("../utils/validators");

// Inscription
async function register(req, res) {
  try {
    const validationError = validateRegisterInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const data = await authService.registerUser(req.body);

    return res.status(201).json({
      message: "Inscription réussie !",
      ...data
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur lors de l'inscription :", error);
    return res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
}

// Connexion
async function login(req, res) {
  try {
    const validationError = validateLoginInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { email, password } = req.body;
    const data = await authService.loginUser(email, password);

    return res.status(200).json({
      message: "Connexion réussie !",
      ...data
    });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur lors de la connexion :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la connexion." });
  }
}

// Profil de l'utilisateur connecté
async function getMe(req, res) {
  try {
    const user = await authService.getUserById(req.user.id);
    return res.status(200).json({ user });
  } catch (error) {
    if (error.status) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Erreur getMe :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

module.exports = {
  register,
  login,
  getMe,
};
