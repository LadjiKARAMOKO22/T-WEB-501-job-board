const jwt = require("jsonwebtoken");

/**
 * Middleware d'authentification optionnelle
 * Si un token valide est fourni, req.user est rempli ; sinon on continue sans erreur.
 * Utile pour les routes accessibles aux visiteurs ET aux utilisateurs connectés.
 */
function optionalAuthMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET || "default_secret_key");
    } catch (error) {
      // Token invalide : on traite la requête comme celle d'un visiteur
      req.user = null;
    }
  }

  next();
}

module.exports = optionalAuthMiddleware;
