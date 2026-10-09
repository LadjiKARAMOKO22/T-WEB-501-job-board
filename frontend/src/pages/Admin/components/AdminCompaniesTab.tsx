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
import type { AdminCompany } from "../../../types";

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

interface AdminCompaniesTabProps {
  companies: AdminCompany[];
  onBanUser: (id: number, type: 'temporaire' | 'definitif') => void;
  onDeleteUser: (id: number) => void;
}

export function AdminCompaniesTab({ companies, onBanUser, onDeleteUser }: AdminCompaniesTabProps) {
  const [companySearch, setCompanySearch] = useState("");
  const [companyPage, setCompanyPage] = useState(1);

  const filteredCompanies = companies.filter(c => 
    `${c.firstname} ${c.lastname} ${c.email}`.toLowerCase().includes(companySearch.toLowerCase())
  );
  const totalCompanyPages = Math.ceil(filteredCompanies.length / ITEMS_PER_PAGE);
  const paginatedCompanies = filteredCompanies.slice((companyPage - 1) * ITEMS_PER_PAGE, companyPage * ITEMS_PER_PAGE);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Gestion des entreprises</h2>
          <p className="text-slate-500 text-sm">Validez les recruteurs et modérez leurs accès.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input 
            placeholder="Rechercher une entreprise..." 
            className="pl-9"
            value={companySearch}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => { setCompanySearch(e.target.value); setCompanyPage(1); }}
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
              {paginatedCompanies.length > 0 ? paginatedCompanies.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.firstname} {c.lastname}</TableCell>
                  <TableCell className="text-slate-500">{c.email}</TableCell>
                  <TableCell className="text-slate-500">{formatDate(c.date)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={c.status === "Vérifié" ? "border-emerald-200 text-emerald-700 bg-emerald-50" : "border-amber-200 text-amber-700 bg-amber-50"}>
                      {c.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end items-center gap-1">
                      <Link to={`/admin/users/${c.id}`} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="Voir entreprise">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button onClick={() => onBanUser(c.id, 'temporaire')} className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors" title="Suspendre temporairement">
                        <ShieldAlert className="w-4 h-4" />
                      </button>
                      <button onClick={() => onBanUser(c.id, 'definitif')} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Bannir définitivement">
                        <UserX className="w-4 h-4" />
                      </button>
                      <button onClick={() => onDeleteUser(c.id)} className="p-2 text-slate-400 hover:text-red-700 hover:bg-red-100 rounded-md transition-colors" title="Supprimer l'entreprise">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-slate-500">Aucune entreprise trouvée.</TableCell>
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
              <PaginationPrevious href="#" onClick={(e: React.MouseEvent) => { e.preventDefault(); setCompanyPage(p => Math.max(1, p - 1)); }} />
            </PaginationItem>
            {[...Array(Math.max(1, totalCompanyPages))].map((_, i) => (
              <PaginationItem key={i}>
                <PaginationLink href="#" isActive={companyPage === i + 1} onClick={(e: React.MouseEvent) => { e.preventDefault(); setCompanyPage(i + 1); }}>
                  {i + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext href="#" onClick={(e: React.MouseEvent) => { e.preventDefault(); setCompanyPage(p => Math.min(Math.max(1, totalCompanyPages), p + 1)); }} />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
