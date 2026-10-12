import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Eye,
  ShieldAlert,
  UserX,
  Trash2,
  Search,
  ShieldCheck,
  MoreHorizontal,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { AdminCompany } from "../../../types";

const ITEMS_PER_PAGE = 5;

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  } catch (e) {
    return dateString;
  }
};

const getStatus = (c: AdminCompany) => {
  if (!c.banned_until) return "Vérifié";
  if (new Date(c.banned_until) > new Date()) {
    if (c.banned_until.includes("2099")) return "Banni";
    return "Suspendu";
  }
  return "Vérifié";
};

const isBanned = (c: AdminCompany) => {
  return c.banned_until ? new Date(c.banned_until) > new Date() : false;
};

interface AdminCompaniesTabProps {
  companies: AdminCompany[];
  onBanUser: (
    id: number,
    type: "temporaire" | "definitif" | "unban",
    name?: string,
  ) => void;
  onDeleteUser: (id: number, name?: string) => void;
}

export function AdminCompaniesTab({
  companies,
  onBanUser,
  onDeleteUser,
}: AdminCompaniesTabProps) {
  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);

  const filteredCompanies = companies.filter((c) =>
    `${c.firstname} ${c.lastname} ${c.email}`
      .toLowerCase()
      .includes(companySearch.toLowerCase()),
  );
  const totalCompanyPages = Math.ceil(
    filteredCompanies.length / ITEMS_PER_PAGE,
  );
  const paginatedCompanies = filteredCompanies.slice(
    (companyPage - 1) * ITEMS_PER_PAGE,
    companyPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="space-y-4">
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
            value={companySearch}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setCompanySearch(e.target.value);
              setCompanyPage(1);
            }}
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
                <TableHead>Inscription</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedCompanies.length > 0 ? (
                paginatedCompanies.map((c) => {
                  const status = getStatus(c);
                  const companyName = `${c.firstname} ${c.lastname}`.trim();
                  return (
                    <TableRow key={c.id}>
                      <TableCell className="font-medium">
                        {companyName}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {c.email}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {formatDate(c.date)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-0.5">
                          <Badge
                            variant={
                              status === "Vérifié" ? "default" : "secondary"
                            }
                            className={
                              status === "Vérifié"
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                : status === "Banni"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                            }
                            title={
                              c.banned_until
                                ? `Jusqu'au : ${formatDate(c.banned_until)}`
                                : undefined
                            }
                          >
                            {status}
                          </Badge>
                          {c.ban_reason && (
                            <span
                              className="text-[11px] text-slate-500 max-w-[140px] truncate"
                              title={c.ban_reason}
                            >
                              {c.ban_reason}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end items-center gap-1">
                          <Link
                            to={`/admin/users/${c.id}`}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="Voir entreprise"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>

                          <DropdownMenu>
                            <DropdownMenuTrigger
                              type="button"
                              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer focus:outline-none"
                              title="Actions de modération"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-52 p-1 bg-white border border-slate-200 shadow-md rounded-lg"
                            >
                              {isBanned(c) ? (
                                <DropdownMenuItem
                                  onClick={() =>
                                    onBanUser(c.id, "unban", companyName)
                                  }
                                  className="cursor-pointer"
                                >
                                  <ShieldCheck className="w-4 h-4 mr-2" />
                                  Réactiver le compte
                                </DropdownMenuItem>
                              ) : (
                                <>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      onBanUser(c.id, "temporaire", companyName)
                                    }
                                    className="cursor-pointer"
                                  >
                                    <ShieldAlert className="w-4 h-4 mr-2" />
                                    Suspendre le compte
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      onBanUser(c.id, "definitif", companyName)
                                    }
                                    className="cursor-pointer"
                                  >
                                    <UserX className="w-4 h-4 mr-2" />
                                    Bannir définitivement
                                  </DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => onDeleteUser(c.id, companyName)}
                                className="cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer l'entreprise
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-6 text-slate-500"
                  >
                    Aucune entreprise trouvée.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <div className="mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  setCompanyPage((p) => Math.max(1, p - 1));
                }}
              />
            </PaginationItem>
            {[...Array(Math.max(1, totalCompanyPages))].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  href="#"
                  isActive={companyPage === i + 1}
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    setCompanyPage(i + 1);
                  }}
                >
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  setCompanyPage((p) =>
                    Math.min(Math.max(1, totalCompanyPages), p + 1),
                  );
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
