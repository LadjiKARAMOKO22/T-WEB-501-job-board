const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

const JWT_SECRET = process.env.JWT_SECRET || "default_secret_key";
const JWT_EXPIRES_IN = "7d";

// Inscription
async function register(req, res) {
  try {
    const { firstname, lastname, email, password, role, phone, address } = req.body;

    if (!firstname || !lastname || !email || !password) {
      return res.status(400).json({ message: "Veuillez remplir tous les champs obligatoires." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Le mot de passe doit contenir au moins 6 caractères." });
    }

    // Vérifier si l'utilisateur existe déjà
    const [existingUsers] = await db.query("SELECT id FROM User WHERE email = ?", [email.toLowerCase().trim()]);
    if (existingUsers.length > 0) {
      return res.status(409).json({ message: "Un compte existe déjà avec cette adresse email." });
    }

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Valider le rôle
    const allowedRoles = ["STUDENT", "RECRUITER"];
    const userRole = allowedRoles.includes(role) ? role : "STUDENT";

    const [result] = await db.query(
      `INSERT INTO User (firstname, lastname, email, password, role, phone, address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [firstname.trim(), lastname.trim(), email.toLowerCase().trim(), hashedPassword, userRole, phone || null, address || null]
    );

    const userId = result.insertId;

    // Générer le token JWT
    const token = jwt.sign(
      { id: userId, email: email.toLowerCase().trim(), role: userRole, firstname, lastname },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(201).json({
      message: "Inscription réussie !",
      token,
      user: {
        id: userId,
        firstname,
        lastname,
        email: email.toLowerCase().trim(),
        role: userRole,
      },
    });
  } catch (error) {
    console.error("Erreur lors de l'inscription :", error);
    return res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
}

// Connexion
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Veuillez fournir un email et un mot de passe." });
    }

    // Chercher l'utilisateur par email
    const [rows] = await db.query("SELECT * FROM User WHERE email = ?", [email.toLowerCase().trim()]);
    if (rows.length === 0) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    const user = rows[0];

    // Vérifier le mot de passe
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    // Générer le token JWT
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        firstname: user.firstname,
        lastname: user.lastname,
      },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      message: "Connexion réussie !",
      token,
      user: {
        id: user.id,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        role: user.role,
        profile_picture: user.profile_picture,
      },
    });
  } catch (error) {
    console.error("Erreur lors de la connexion :", error);
    return res.status(500).json({ message: "Erreur serveur lors de la connexion." });
  }
}

// Profil de l'utilisateur connecté
async function getMe(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT id, firstname, lastname, email, role, phone, address, profile_picture, create_at FROM User WHERE id = ?",
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Utilisateur non trouvé." });
    }

    return res.status(200).json({ user: rows[0] });
  } catch (error) {
    console.error("Erreur getMe :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

module.exports = {
  register,
  login,
  getMe,
};
