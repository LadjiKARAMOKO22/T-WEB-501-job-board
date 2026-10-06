import { useAuth } from "../../context/AuthContext";
import {
  ShieldCheck,
  Users,
  Briefcase,
  BarChart3,
  Settings,
  LogOut,
  Home,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const stats = [
    {
      label: "Candidats inscrits",
      value: "1,204",
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      label: "Entreprises partenaires",
      value: "87",
      icon: Briefcase,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100",
    },
    {
      label: "Offres actives",
      value: "342",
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

  // Données mockées pour la démo
  const mockUsers = [
    {
      id: 1,
      name: "Jean Dupont",
      email: "jean@example.com",
      date: "02/10/2026",
      status: "Actif",
    },
    {
      id: 2,
      name: "Alice Martin",
      email: "alice@example.com",
      date: "01/10/2026",
      status: "Actif",
    },
    {
      id: 3,
      name: "Lucas Bernard",
      email: "lucas@example.com",
      date: "28/09/2026",
      status: "Inactif",
    },
    {
      id: 4,
      name: "Emma Petit",
      email: "emma@example.com",
      date: "25/09/2026",
      status: "Actif",
    },
    {
      id: 5,
      name: "Thomas Leroy",
      email: "thomas@example.com",
      date: "20/09/2026",
      status: "Banni",
    },
  ];

  const mockCompanies = [
    {
      id: 1,
      name: "Tech Corp",
      email: "contact@techcorp.com",
      offers: 12,
      status: "Vérifié",
    },
    {
      id: 2,
      name: "Innovate Ltd",
      email: "hr@innovateltd.fr",
      offers: 5,
      status: "En attente",
    },
    {
      id: 3,
      name: "WebSolutions",
      email: "jobs@websolutions.com",
      offers: 3,
      status: "Vérifié",
    },
    {
      id: 4,
      name: "DataSystems",
      email: "recrutement@datasys.io",
      offers: 8,
      status: "Vérifié",
    },
    {
      id: 5,
      name: "Startup XYZ",
      email: "hello@startupxyz.com",
      offers: 0,
      status: "Rejeté",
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
          <span>Back Office</span>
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
                <BreadcrumbPage>Administration</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="bg-white border shadow-sm p-1">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-slate-100 data-[state=active]:text-blue-700"
            >
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger
              value="users"
              className="data-[state=active]:bg-slate-100 data-[state=active]:text-blue-700"
            >
              Candidats
            </TabsTrigger>
            <TabsTrigger
              value="companies"
              className="data-[state=active]:bg-slate-100 data-[state=active]:text-blue-700"
            >
              Entreprises
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Vue d'ensemble */}
          <TabsContent value="overview" className="space-y-8">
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
                      Gérez les utilisateurs, les offres et surveillez
                      l'activité de la plateforme depuis votre espace.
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
          </TabsContent>

          {/* TAB 2: Candidats */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Gestion des candidats
                </h2>
                <p className="text-slate-500 text-sm">
                  Consultez et modérez les comptes des utilisateurs inscrits.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Rechercher un candidat..."
                  className="pl-9"
                />
              </div>
            </div>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Inscription</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.name}</TableCell>
                        <TableCell className="text-slate-500">
                          {u.email}
                        </TableCell>
                        <TableCell className="text-slate-500">
                          {u.date}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              u.status === "Actif"
                                ? "default"
                                : u.status === "Inactif"
                                  ? "secondary"
                                  : "destructive"
                            }
                            className={
                              u.status === "Actif"
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                : ""
                            }
                          >
                            {u.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-500"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            {/* Pagination Component */}
            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious href="#" />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" isActive>
                      1
                    </PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#">2</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#">3</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext href="#" />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </TabsContent>

          {/* TAB 3: Entreprises */}
          <TabsContent value="companies" className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Gestion des entreprises
                </h2>
                <p className="text-slate-500 text-sm">
                  Validez les recruteurs et modérez leurs accès.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Rechercher une entreprise..."
                  className="pl-9"
                />
              </div>
            </div>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-slate-50">
                    <TableRow>
                      <TableHead>Nom de l'entreprise</TableHead>
                      <TableHead>Email Contact</TableHead>
                      <TableHead>Offres publiées</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockCompanies.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell className="text-slate-500">
                          {c.email}
                        </TableCell>
                        <TableCell className="text-slate-500">
                          {c.offers}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={
                              c.status === "Vérifié"
                                ? "border-emerald-200 text-emerald-700 bg-emerald-50"
                                : c.status === "En attente"
                                  ? "border-amber-200 text-amber-700 bg-amber-50"
                                  : "border-red-200 text-red-700 bg-red-50"
                            }
                          >
                            {c.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-500"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Card>

            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious href="#" />
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#" isActive>
                      1
                    </PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationLink href="#">2</PaginationLink>
                  </PaginationItem>
                  <PaginationItem>
                    <PaginationNext href="#" />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
