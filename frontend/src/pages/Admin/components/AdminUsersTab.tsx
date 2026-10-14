import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Eye,
  MoreHorizontal,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserX,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { AdminUser } from "../../../types";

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

const getStatus = (u: AdminUser) => {
  if (!u.banned_until) return "Actif";
  if (new Date(u.banned_until) > new Date()) {
    if (u.banned_until.includes("2099")) return "Banni";
    return "Suspendu";
  }
  return "Actif";
};

const isBanned = (u: AdminUser) => {
  return u.banned_until ? new Date(u.banned_until) > new Date() : false;
};

interface AdminUsersTabProps {
  users: AdminUser[];
  currentUserId?: number;
  onPromoteUser: (id: number, name?: string) => void;
  onDemoteUser: (id: number, name?: string) => void;
  onBanUser: (
    id: number,
    type: "temporaire" | "definitif" | "unban",
    name?: string,
  ) => void;
  onDeleteUser: (id: number, name?: string) => void;
}

export function AdminUsersTab({
  users,
  currentUserId,
  onPromoteUser,
  onDemoteUser,
  onBanUser,
  onDeleteUser,
}: AdminUsersTabProps) {
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);

  const filteredUsers = users.filter((u) =>
    `${u.firstname} ${u.lastname} ${u.email}`
      .toLowerCase()
      .includes(userSearch.toLowerCase()),
  );
  const totalUserPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice(
    (userPage - 1) * ITEMS_PER_PAGE,
    userPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="space-y-4">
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
            value={userSearch}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
              setUserSearch(e.target.value);
              setUserPage(1);
            }}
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
                <TableHead>Admin</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((u) => {
                  const status = getStatus(u);
                  const fullName = `${u.firstname} ${u.lastname}`.trim();
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{fullName}</TableCell>
                      <TableCell className="text-slate-500">
                        {u.email}
                      </TableCell>
                      <TableCell className="text-slate-500">
                        {formatDate(u.date)}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={u.role === "ADMIN" ? "default" : "secondary"}
                          className={
                            u.role === "ADMIN"
                              ? "bg-blue-100 text-blue-700 hover:bg-blue-200"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }
                        >
                          {u.role === "ADMIN" ? "Oui" : "Non"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-0.5">
                          <Badge
                            variant={
                              status === "Actif" ? "default" : "secondary"
                            }
                            className={
                              status === "Actif"
                                ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                : status === "Banni"
                                  ? "bg-red-100 text-red-700"
                                  : "bg-amber-100 text-amber-700"
                            }
                            title={
                              u.banned_until
                                ? `Jusqu'au : ${formatDate(u.banned_until)}`
                                : undefined
                            }
                          >
                            {status}
                          </Badge>
                          {u.ban_reason && (
                            <span
                              className="text-[11px] text-slate-500 max-w-[140px] truncate"
                              title={u.ban_reason}
                            >
                              {u.ban_reason}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end items-center gap-1">
                          <Link
                            to={`/admin/users/${u.id}`}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                            title="Voir profil"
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
                              {isBanned(u) ? (
                                <DropdownMenuItem
                                  onClick={() =>
                                    onBanUser(u.id, "unban", fullName)
                                  }
                                  className="cursor-pointer"
                                >
                                  <ShieldCheck className="w-4 h-4 mr-2" />
                                  Réactiver le compte
                                </DropdownMenuItem>
                              ) : (
                                <>
                                  {u.role === "ADMIN" &&
                                  u.id !== currentUserId ? (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        onDemoteUser(u.id, fullName)
                                      }
                                      className="cursor-pointer"
                                    >
                                      <ShieldAlert className="w-4 h-4 mr-2" />
                                      Rétrograder en utilisateur
                                    </DropdownMenuItem>
                                  ) : u.role !== "ADMIN" ? (
                                    <DropdownMenuItem
                                      onClick={() =>
                                        onPromoteUser(u.id, fullName)
                                      }
                                      className="cursor-pointer"
                                    >
                                      <ShieldCheck className="w-4 h-4 mr-2" />
                                      Promouvoir en administrateur
                                    </DropdownMenuItem>
                                  ) : null}
                                  <DropdownMenuItem
                                    onClick={() =>
                                      onBanUser(u.id, "temporaire", fullName)
                                    }
                                    className="cursor-pointer"
                                  >
                                    <ShieldAlert className="w-4 h-4 mr-2" />
                                    Suspendre le compte
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() =>
                                      onBanUser(u.id, "definitif", fullName)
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
                                onClick={() => onDeleteUser(u.id, fullName)}
                                className="cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer le compte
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
                    colSpan={6}
                    className="text-center py-6 text-slate-500"
                  >
                    Aucun candidat trouvé.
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
                  setUserPage((p) => Math.max(1, p - 1));
                }}
              />
            </PaginationItem>
            {[...Array(Math.max(1, totalUserPages))].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink
                  href="#"
                  isActive={userPage === i + 1}
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    setUserPage(i + 1);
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
                  setUserPage((p) =>
                    Math.min(Math.max(1, totalUserPages), p + 1),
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
