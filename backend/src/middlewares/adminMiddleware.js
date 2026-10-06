const jwt = require("jsonwebtoken");

/**
 * Middleware Admin — s'utilise APRÈS authMiddleware
 * Vérifie que l'utilisateur authentifié possède le rôle ADMIN.
 * 
 * Usage dans une route :
 *   router.get("/admin/...", authMiddleware, adminMiddleware, controller)
 */
function adminMiddleware(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Non authentifié." });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Accès refusé. Réservé aux administrateurs." });
  }

  next();
}

module.exports = adminMiddleware;
