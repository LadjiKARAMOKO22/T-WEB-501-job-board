import { Briefcase, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-lg text-slate-900"
        >
          <Briefcase className="w-5 h-5 text-blue-600" />
          <span>JobBoard</span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            to="/jobs"
            className="text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Offres d'emploi
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {user?.role === "ADMIN" && (
                <Link
                  to="/admin"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Administration
                </Link>
              )}
              <Link
                to="/profile"
                className="text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 font-medium cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Déconnexion
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-sm font-medium text-slate-700 hover:text-blue-600 px-4 py-2 rounded-lg transition-colors cursor-pointer"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition-colors shadow-xs cursor-pointer"
              >
                Inscription
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
