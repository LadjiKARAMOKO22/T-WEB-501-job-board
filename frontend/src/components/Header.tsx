import { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Menu, X, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { label: "Offres d’emploi", href: "#offres" },
  { label: "Alternance", href: "#offres" },
  { label: "Stages", href: "#offres" },
  { label: "Entreprises", href: "#metiers" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-extrabold text-brand-dark"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand text-white">
            <Briefcase size={20} />
          </span>
          JobBoard
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="text-sm font-medium text-slate-600 hover:text-brand"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <User size={16} /> Profil
              </Link>
              <button
                onClick={logout}
                className="rounded-full bg-slate-200 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                <User size={16} /> Se connecter
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
              >
                Créer un compte
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-2 font-medium text-slate-700"
            >
              {l.label}
            </a>
          ))}
          <div className="mt-3 flex gap-3 flex-col sm:flex-row">
            {isAuthenticated ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full border border-slate-300 py-2 text-center text-sm font-semibold"
                >
                  Profil
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setOpen(false);
                  }}
                  className="flex-1 rounded-full bg-slate-200 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full border border-slate-300 py-2 text-center text-sm font-semibold"
                >
                  Se connecter
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full bg-brand py-2 text-center text-sm font-semibold text-white"
                >
                  Créer un compte
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
