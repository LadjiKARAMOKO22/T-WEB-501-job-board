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

module.exports = {
  validatePassword,
  validateRegisterInput,
  validateLoginInput,
};

