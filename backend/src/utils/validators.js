function validatePassword(password) {
  if (!password || typeof password !== "string") {
    return "Le mot de passe est requis.";
  }
  if (password.length < 12) {
    return "Le mot de passe doit contenir au moins 12 caractères.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Le mot de passe doit contenir au moins une lettre majuscule.";
  }
  if (!/[a-z]/.test(password)) {
    return "Le mot de passe doit contenir au moins une lettre minuscule.";
  }
  if (!/[0-9]/.test(password)) {
    return "Le mot de passe doit contenir au moins un chiffre.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Le mot de passe doit contenir au moins un caractère spécial (@, ., !, etc.).";
  }
  return null; // Pas d'erreur
}

function validateRegisterInput(data) {
  const { firstname, lastname, email, password } = data;
  if (!firstname || !lastname || !email || !password) {
    return "Veuillez remplir tous les champs obligatoires.";
  }
  const passwordError = validatePassword(password);
  if (passwordError) {
    return passwordError;
  }
  return null; // Pas d'erreur
}

function validateLoginInput(data) {
  const { email, password } = data;
  if (!email || !password) {
    return "Veuillez fournir un email et un mot de passe.";
  }
  return null; // Pas d'erreur
}

const REQUIRED_USER_FIELDS = ["firstname", "lastname", "email"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Ne garde que les champs autorisés du body et normalise les valeurs vides.
 * Renvoie { data, error } : error est non nul si un champ obligatoire est vidé
 * ou si l'email est invalide.
 */
function sanitizeUserUpdate(body, allowedFields) {
  const data = {};

  for (const field of allowedFields) {
    if (!(field in body)) continue;
    let value = body[field];

    if (typeof value === "string") value = value.trim();
    if (value === "" || value === "undefined") value = null;

    if (REQUIRED_USER_FIELDS.includes(field) && value === null) {
      return { data: null, error: `Le champ ${field} est obligatoire.` };
    }
    data[field] = value;
  }

  if (data.email) {
    data.email = data.email.toLowerCase();
    if (!EMAIL_REGEX.test(data.email)) {
      return { data: null, error: "Adresse email invalide." };
    }
  }

  return { data, error: null };
}

module.exports = {
  validatePassword,
  validateRegisterInput,
  validateLoginInput,
  sanitizeUserUpdate,
};

