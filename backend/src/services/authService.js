const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userRepository = require("../repositories/userRepository");

const JWT_SECRET = process.env.JWT_SECRET || "default_secret_key";
const JWT_EXPIRES_IN = "7d";

async function registerUser(userData) {
  const { firstname, lastname, email, password, role, phone, address } = userData;

  const emailExists = await userRepository.checkEmailExists(email);
  if (emailExists) {
    const error = new Error("Un compte existe déjà avec cette adresse email.");
    error.status = 409;
    throw error;
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const allowedRoles = ["STUDENT", "RECRUITER"];
  const userRole = allowedRoles.includes(role) ? role : "STUDENT";

  const userId = await userRepository.createUser({
    firstname, lastname, email, hashedPassword, role: userRole, phone, address
  });

  const token = jwt.sign(
    { id: userId, email: email.toLowerCase().trim(), role: userRole, firstname, lastname },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    token,
    user: {
      id: userId,
      firstname,
      lastname,
      email: email.toLowerCase().trim(),
      role: userRole,
      phone: phone || null,
      address: address || null,
    }
  };
}

async function loginUser(email, password) {
  const user = await userRepository.findUserByEmail(email);
  if (!user) {
    const error = new Error("Email ou mot de passe incorrect.");
    error.status = 401;
    throw error;
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    const error = new Error("Email ou mot de passe incorrect.");
    error.status = 401;
    throw error;
  }

  if (user.banned_until && new Date(user.banned_until) > new Date()) {
    const banDate = new Date(user.banned_until);
    const isPermanent = banDate.getFullYear() > 2090;
    const dateStr = isPermanent ? "" : ` jusqu'au ${banDate.toLocaleDateString("fr-FR")}`;
    const error = new Error(`Votre compte est suspendu${dateStr}. Motif : ${user.ban_reason || 'Non spécifié'}`);
    error.status = 403;
    throw error;
  }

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

  return {
    token,
    user: {
      id: user.id,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      profile_picture: user.profile_picture,
    }
  };
}

async function getUserById(userId) {
  const user = await userRepository.findUserById(userId);
  if (!user) {
    const error = new Error("Utilisateur non trouvé.");
    error.status = 404;
    throw error;
  }
  return user;
}

module.exports = {
  registerUser,
  loginUser,
  getUserById,
};
