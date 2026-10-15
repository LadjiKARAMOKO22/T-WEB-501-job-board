import { Button } from "@/components/ui/button";
import { Briefcase, LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { canApplyToOffers } from "../lib/roles";
import { NotificationBell } from "./notifications/NotificationBell";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-4 md:px-6 shadow-sm">
      <Link
        to="/"
        className="flex items-center gap-2 font-bold text-xl text-blue-600 leading-none"
      >
        <Briefcase className="w-6 h-6 shrink-0" />
        <span
          className={
            user?.role === "ADMIN" || user?.role === "RECRUITER"
              ? "hidden md:inline leading-none"
              : "leading-none"
          }
        >
          JobBoard
        </span>
      </Link>

      {user?.role === "ADMIN" && (
        <>
          <div className="w-px h-6 bg-slate-200 mx-2 hidden md:block"></div>
          <Link
            to="/admin"
            className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors leading-none"
          >
            <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0" />
            <span>Back Office</span>
          </Link>
        </>
      )}

      {user?.role === "RECRUITER" && (
        <>
          <div className="w-px h-6 bg-slate-200 mx-2 hidden md:block"></div>
          <Link
            to="/recruiter"
            aria-label="Espace recruteur"
            className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-brand transition-colors leading-none"
          >
            <LayoutDashboard className="w-5 h-5 text-brand shrink-0" />
            <span className="hidden sm:inline">Espace recruteur</span>
          </Link>
        </>
      )}

      <div className="flex items-center gap-4">
        <Link
          to="/jobs"
          className="flex items-center text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors leading-none"
        >
          Offres d'emploi
        </Link>
      </div>

      <div className="ml-auto flex items-center gap-4">
        {isAuthenticated ? (
          <>
            {canApplyToOffers(user?.role) && <NotificationBell />}
            <Link
              to="/profile"
              className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors"
            >
              Profil
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-slate-500 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="w-4 h-4 mr-2 hidden sm:inline" />
              Déconnexion
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-sm font-medium text-slate-700 hover:text-blue-600 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Connexion
            </Link>
            <Link
              to="/register"
              className="text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg transition-colors shadow-xs cursor-pointer"
            >
              Inscription
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
