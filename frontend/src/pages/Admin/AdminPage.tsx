import { useAuth } from "../../context/AuthContext";
import { Home } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../api/adminApi";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AdminUser, AdminCompany } from "../../types";

import { AdminHeader } from "./components/AdminHeader";
import { AdminOverviewTab } from "./components/AdminOverviewTab";
import { AdminUsersTab } from "./components/AdminUsersTab";
import { AdminCompaniesTab } from "./components/AdminCompaniesTab";

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "overview";
  const setActiveTab = (tab: string) => {
    setSearchParams({ tab });
  };

  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    actionLabel: string;
    actionVariant: "destructive" | "default";
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    actionLabel: "",
    actionVariant: "default",
    onConfirm: () => {},
  });

  const { data: users = [] } = useQuery<AdminUser[]>({
    queryKey: ["admin", "students"],
    queryFn: adminApi.getStudents,
  });

  const { data: companies = [] } = useQuery<AdminCompany[]>({
    queryKey: ["admin", "recruiters"],
    queryFn: adminApi.getRecruiters,
  });

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDeleteUser = (id: number) => {
    setDialogConfig({
      isOpen: true,
      title: "Supprimer l'utilisateur",
      description: "Voulez-vous vraiment supprimer cet utilisateur ? Cette action est irréversible.",
      actionLabel: "Supprimer",
      actionVariant: "destructive",
      onConfirm: async () => {
        try {
          await adminApi.deleteUser(id);
          queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
          queryClient.invalidateQueries({ queryKey: ["admin", "recruiters"] });
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  const handleBanUser = (id: number, type: 'temporaire' | 'definitif') => {
    const isTemporaire = type === 'temporaire';
    setDialogConfig({
      isOpen: true,
      title: isTemporaire ? "Suspendre l'utilisateur" : "Bannir l'utilisateur",
      description: isTemporaire 
        ? "Voulez-vous suspendre temporairement cet utilisateur ?" 
        : "Voulez-vous bannir définitivement cet utilisateur ?",
      actionLabel: isTemporaire ? "Suspendre" : "Bannir",
      actionVariant: "destructive",
      onConfirm: async () => {
        try {
          await adminApi.updateUser(id, { status: isTemporaire ? 'Suspendu' : 'Banni' });
          queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
          queryClient.invalidateQueries({ queryKey: ["admin", "recruiters"] });
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <AdminHeader user={user} onLogout={handleLogout} />

      <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
        <div className="mb-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/"><Home className="w-4 h-4" /></BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Administration</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="w-full flex justify-start! border-b border-slate-200 bg-transparent! p-0 h-auto rounded-none mb-6 gap-2">
            <TabsTrigger 
              value="overview" 
              className="flex-none! rounded-none! border-0! border-b-2! border-transparent px-4 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!"
            >
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger 
              value="users" 
              className="flex-none! rounded-none! border-0! border-b-2! border-transparent px-4 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!"
            >
              Candidats
            </TabsTrigger>
            <TabsTrigger 
              value="companies" 
              className="flex-none! rounded-none! border-0! border-b-2! border-transparent px-4 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!"
            >
              Entreprises
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <AdminOverviewTab user={user} usersCount={users.length} companiesCount={companies.length} />
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <AdminUsersTab users={users} onBanUser={handleBanUser} onDeleteUser={handleDeleteUser} />
          </TabsContent>

          <TabsContent value="companies" className="space-y-4">
            <AdminCompaniesTab companies={companies} onBanUser={handleBanUser} onDeleteUser={handleDeleteUser} />
          </TabsContent>
        </Tabs>
      </main>
      
      <AlertDialog open={dialogConfig.isOpen} onOpenChange={(open: boolean) => setDialogConfig(prev => ({ ...prev, isOpen: open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogConfig.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogConfig.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={dialogConfig.onConfirm}
              className={dialogConfig.actionVariant === "destructive" ? "bg-red-600 hover:bg-red-700 text-white" : ""}
            >
              {dialogConfig.actionLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
