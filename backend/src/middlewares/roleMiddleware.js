/**
 * Middleware de rôles — s'utilise APRÈS authMiddleware
 * Vérifie que l'utilisateur authentifié possède l'un des rôles autorisés.
 *
 * Usage dans une route :
 *   router.post("/", authMiddleware, requireRole("RECRUITER", "ADMIN"), controller)
 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Non authentifié." });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé. Rôle insuffisant." });
    }

    next();
  };
}

module.exports = requireRole;
