import {
  ShieldCheck,
  Users,
  Briefcase,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface StatCard {
  label: string;
  value: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}

interface AdminOverviewTabProps {
  user: any;
  usersCount: number;
  companiesCount: number;
}

export function AdminOverviewTab({
  user,
  usersCount,
  companiesCount,
}: AdminOverviewTabProps) {
  const stats: StatCard[] = [
    {
      label: "Candidats inscrits",
      value: usersCount.toString(),
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      label: "Entreprises partenaires",
      value: companiesCount.toString(),
      icon: Briefcase,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      label: "Offres actives",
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
    <div className="space-y-8">
      <Card className="bg-blue-600 text-white border-0 shadow-md">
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

      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Statistiques clés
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
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <h3 className="text-2xl font-bold text-slate-900">{value}</h3>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
