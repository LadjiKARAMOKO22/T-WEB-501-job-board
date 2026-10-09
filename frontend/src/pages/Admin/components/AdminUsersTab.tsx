import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, ShieldAlert, UserX, Trash2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import type { AdminUser } from "../../../types";

const ITEMS_PER_PAGE = 5;

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(dateString));
  } catch (e) {
    return dateString;
  }
};

interface AdminUsersTabProps {
  users: AdminUser[];
  onBanUser: (id: number, type: 'temporaire' | 'definitif') => void;
  onDeleteUser: (id: number) => void;
}

export function AdminUsersTab({ users, onBanUser, onDeleteUser }: AdminUsersTabProps) {
  const [userSearch, setUserSearch] = useState("");
  const [userPage, setUserPage] = useState(1);

  const filteredUsers = users.filter(u => 
    `${u.firstname} ${u.lastname} ${u.email}`.toLowerCase().includes(userSearch.toLowerCase())
  );
  const totalUserPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = filteredUsers.slice((userPage - 1) * ITEMS_PER_PAGE, userPage * ITEMS_PER_PAGE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Gestion des candidats</h2>
          <p className="text-slate-500 text-sm">Consultez et modérez les comptes des utilisateurs inscrits.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Rechercher un candidat..." 
            className="pl-9" 
            value={userSearch}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setUserSearch(e.target.value); setUserPage(1); }}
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
              {paginatedUsers.length > 0 ? paginatedUsers.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.firstname} {u.lastname}</TableCell>
                  <TableCell className="text-slate-500">{u.email}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(u.date)}</TableCell>
                  <TableCell>
                    <Badge variant={u.status === "Actif" ? "default" : "secondary"} className={u.status === "Actif" ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : ""}>
                      {u.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end items-center gap-1">
                      <Link to={`/admin/users/${u.id}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Voir profil">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button onClick={() => onBanUser(u.id, 'temporaire')} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors" title="Suspendre temporairement">
                        <ShieldAlert className="w-4 h-4" />
                      </button>
                      <button onClick={() => onBanUser(u.id, 'definitif')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Bannir définitivement">
                        <UserX className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDeleteUser(u.id)} className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-100 rounded-md transition-colors" title="Supprimer le compte">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-slate-500">Aucun candidat trouvé.</TableCell>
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
              <PaginationPrevious href="#" onClick={(e: React.MouseEvent) => { e.preventDefault(); setUserPage(p => Math.max(1, p - 1)); }} />
            </PaginationItem>
            {[...Array(Math.max(1, totalUserPages))].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink href="#" isActive={userPage === i + 1} onClick={(e: React.MouseEvent) => { e.preventDefault(); setUserPage(i + 1); }}>
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext href="#" onClick={(e: React.MouseEvent) => { e.preventDefault(); setUserPage(p => Math.min(Math.max(1, totalUserPages), p + 1)); }} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
