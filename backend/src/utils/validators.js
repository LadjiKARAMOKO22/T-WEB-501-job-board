function validateRegisterInput(data) {
  const { firstname, lastname, email, password } = data;
  if (!firstname || !lastname || !email || !password) {
    return "Veuillez remplir tous les champs obligatoires.";
  }
  if (password.length < 6) {
    return "Le mot de passe doit contenir au moins 6 caractères.";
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
  validateRegisterInput,
  validateLoginInput,
};
