import { useAuth } from "../../context/AuthContext";
import { ShieldCheck, Users, Briefcase, BarChart3, Settings, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const stats = [
    { label: "Utilisateurs", value: "—", icon: Users, color: "bg-blue-500" },
    { label: "Offres publiées", value: "—", icon: Briefcase, color: "bg-emerald-500" },
    { label: "Candidatures", value: "—", icon: BarChart3, color: "bg-violet-500" },
    { label: "Paramètres", value: "", icon: Settings, color: "bg-slate-500" },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-violet-600 flex items-center justify-center">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white">Panneau d'administration</h1>
            <p className="text-xs text-slate-400">Job Board — Accès restreint</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-medium text-white">{user?.firstname} {user?.lastname}</p>
            <p className="text-xs text-violet-400 font-medium uppercase tracking-wide">Admin</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            <LogOut size={16} />
            Déconnexion
          </button>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Bannière de bienvenue */}
        <div className="rounded-2xl bg-gradient-to-r from-violet-900/50 to-indigo-900/50 border border-violet-700/40 p-6 mb-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-violet-600 flex items-center justify-center flex-shrink-0">
              <ShieldCheck size={28} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                Bienvenue, {user?.firstname} 👋
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                Vous êtes connecté en tant qu'administrateur. Vous avez accès à toutes les fonctionnalités de gestion.
              </p>
            </div>
          </div>
        </div>

        {/* Cartes de statistiques */}
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">
          Vue d'ensemble
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-3 hover:border-slate-700 transition-colors"
            >
              <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
                <Icon size={20} className="text-white" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{value || "—"}</p>
                <p className="text-sm text-slate-400">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Section actions */}
        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">
          Actions rapides
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <ActionCard
            icon={Users}
            title="Gérer les utilisateurs"
            description="Consulter, modifier ou supprimer les comptes utilisateurs."
            color="text-blue-400"
            disabled
          />
          <ActionCard
            icon={Briefcase}
            title="Gérer les offres"
            description="Modérer et administrer les offres d'emploi publiées."
            color="text-emerald-400"
            disabled
          />
          <ActionCard
            icon={Settings}
            title="Paramètres"
            description="Configurer les options globales de la plateforme."
            color="text-slate-400"
            disabled
          />
        </div>
      </main>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, color, disabled }) {
  return (
    <div
      className={`bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-3 ${
        disabled ? "opacity-60 cursor-not-allowed" : "hover:border-slate-600 cursor-pointer transition-colors"
      }`}
    >
      <Icon size={22} className={color} />
      <div>
        <p className="font-semibold text-white text-sm">{title}</p>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">{description}</p>
      </div>
      {disabled && (
        <span className="text-xs text-slate-600 mt-auto">Bientôt disponible</span>
      )}
    </div>
  );
}
