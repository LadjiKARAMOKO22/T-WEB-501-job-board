import { useAuth } from "../../context/AuthContext";
import {
  ShieldCheck,
  Users,
  Briefcase,
  BarChart3,
  Settings,
  LogOut,
  Home,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const stats = [
    {
      label: "Utilisateurs",
      value: "—",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      label: "Offres publiées",
      value: "—",
      icon: Briefcase,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      label: "Candidatures",
      value: "—",
      icon: BarChart3,
      color: "text-violet-600",
      bgColor: "bg-violet-100",
    },
    {
      label: "Paramètres",
      value: "—",
      icon: Settings,
      color: "text-slate-600",
      bgColor: "bg-slate-100",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navbar / Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-4 md:px-6 shadow-sm">
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-xl text-blue-600"
        >
          <Briefcase className="w-6 h-6" />
          <span className="hidden md:inline">JobBoard</span>
        </Link>
        <div className="w-px h-6 bg-slate-200 mx-2 hidden md:block"></div>
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <span>Administration</span>
        </div>

        <div className="ml-auto flex items-center gap-4">
          <div className="hidden md:flex flex-col text-right">
            <span className="text-sm font-medium text-slate-900">
              {user?.firstname} {user?.lastname}
            </span>
            <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
              Admin
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-slate-500 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 mr-2 hidden sm:inline" />
            Déconnexion
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">
                  <Home className="w-4 h-4" />
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Tableau de bord administrateur</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        {/* Welcome Banner */}
        <Card className="mb-8 bg-blue-600 text-white border-0 shadow-md">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-white">
                  Bonjour, {user?.firstname} 👋
                </CardTitle>
                <CardDescription className="text-blue-100 text-base mt-1">
                  Gérez les utilisateurs, les offres et surveillez l'activité de
                  la plateforme depuis votre espace.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Stats Grid */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Vue d'ensemble
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map(({ label, value, icon: Icon, color, bgColor }) => (
              <Card key={label} className="shadow-sm border-slate-200">
                <CardContent className="p-6 flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-lg ${bgColor} flex items-center justify-center shrink-0`}
                  >
                    <Icon className={`w-6 h-6 ${color}`} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {label}
                    </p>
                    <h3 className="text-2xl font-bold text-slate-900">
                      {value}
                    </h3>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Actions Grid */}
        <div>
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Actions rapides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ActionCard
              icon={Users}
              title="Gérer les utilisateurs"
              description="Consulter, modifier ou bloquer les comptes des candidats et recruteurs."
              actionText="Voir les utilisateurs"
            />
            <ActionCard
              icon={Briefcase}
              title="Gérer les offres d'emploi"
              description="Modérer, valider ou supprimer les annonces publiées sur la plateforme."
              actionText="Voir les offres"
            />
            <ActionCard
              icon={Settings}
              title="Configuration globale"
              description="Ajuster les paramètres système et les catégories professionnelles."
              actionText="Ouvrir les paramètres"
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function ActionCard({ icon: Icon, title, description, actionText }) {
  return (
    <Card className="flex flex-col shadow-sm border-slate-200">
      <CardHeader>
        <div className="w-10 h-10 rounded-md bg-slate-100 flex items-center justify-center mb-2">
          <Icon className="w-5 h-5 text-slate-700" />
        </div>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription className="text-sm">{description}</CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto pt-0">
        <Button variant="outline" className="w-full" disabled>
          {actionText}
        </Button>
      </CardFooter>
    </Card>
  );
}
