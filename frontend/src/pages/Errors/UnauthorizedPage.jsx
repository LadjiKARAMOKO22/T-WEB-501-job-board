import { ShieldOff } from "lucide-react";
import { Link } from "react-router-dom";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-red-900/40 border border-red-700/40 flex items-center justify-center mx-auto mb-6">
          <ShieldOff size={40} className="text-red-400" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">Accès refusé</h1>
        <p className="text-slate-400 mb-8">
          Vous n'avez pas les droits nécessaires pour accéder à cette page.
          Connectez-vous avec un compte administrateur.
        </p>
        <div className="flex gap-3 justify-center">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium transition-colors"
          >
            Retour à l'accueil
          </Link>
          <Link
            to="/login"
            className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium transition-colors"
          >
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
