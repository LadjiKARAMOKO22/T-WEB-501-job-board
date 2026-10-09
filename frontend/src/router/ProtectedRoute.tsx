import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { UserRole } from "../types";
/**
 * ProtectedRoute — Composant de protection des routes
 *
 * Props :
 *  - allowedRoles : tableau de rôles autorisés (ex: ["ADMIN"] ou ["STUDENT", "RECRUITER"])
 *                   Si omis, n'importe quel utilisateur connecté peut accéder.
 *
 * Comportement :
 *  - Chargement en cours → spinner (attend la vérification du token)
 *  - Non connecté → redirige vers /login
 *  - Connecté mais mauvais rôle → redirige vers /unauthorized (403)
 *  - OK → affiche la route enfant avec <Outlet />
 */

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, loading } = useAuth();

  // Attendre que le token soit vérifié avant de rediriger
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <p style={{ color: "#64748b" }}>Vérification des droits d'accès...</p>
      </div>
    );
  }

  // Non connecté → page de connexion
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Connecté mais rôle insuffisant → page 403
  if (allowedRoles && !allowedRoles.includes(user!.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Accès autorisé → affiche la route enfant
  return <Outlet />;
}
