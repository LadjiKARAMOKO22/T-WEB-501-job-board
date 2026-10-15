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
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Home } from "lucide-react";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  useAdminOffers,
  useAdminRecruiters,
  useAdminStudents,
  useDeleteAdminOffer,
  useDeleteAdminUser,
  useDemoteAdminUser,
  usePromoteAdminUser,
  useUpdateAdminOffer,
  useUpdateAdminUser,
} from "../../hooks";

import { DeleteAccountModal } from "../../components/DeleteAccountModal";
import Navbar from "../../components/Navbar";
import { AdminCompaniesTab } from "./components/AdminCompaniesTab";
import { AdminOffersTab } from "./components/AdminOffersTab";
import { AdminOverviewTab } from "./components/AdminOverviewTab";
import { AdminUsersTab } from "./components/AdminUsersTab";
import { BanDialog } from "./components/BanDialog";

export default function AdminPage() {
  const { user } = useAuth();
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
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: "",
    description: "",
    actionLabel: "",
    actionVariant: "default",
    onConfirm: () => {},
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [banModal, setBanModal] = useState<{
    isOpen: boolean;
    userId: number | null;
    userName?: string;
    initialType?: "temporaire" | "definitif";
  }>({
    isOpen: false,
    userId: null,
  });

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    userId: number | null;
    userName?: string;
  }>({
    isOpen: false,
    userId: null,
  });

  // Queries TanStack Query optimisées via nos custom hooks
  const { data: users = [] } = useAdminStudents();
  const { data: companies = [] } = useAdminRecruiters();
  const { data: offers = [] } = useAdminOffers();

  // Mutations TanStack Query avec invalidation automatique de cache
  const updateAdminUserMutation = useUpdateAdminUser();
  const promoteAdminUserMutation = usePromoteAdminUser();
  const demoteAdminUserMutation = useDemoteAdminUser();
  const updateAdminOfferMutation = useUpdateAdminOffer();
  const deleteAdminOfferMutation = useDeleteAdminOffer();
  const deleteAdminUserMutation = useDeleteAdminUser();

  const handleConfirmAction = async () => {
    try {
      setIsSubmitting(true);
      await dialogConfig.onConfirm();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
      setDialogConfig((prev) => ({ ...prev, isOpen: false }));
    }
  };

  const handleDeleteUser = (id: number, name?: string) => {
    setDeleteModal({
      isOpen: true,
      userId: id,
      userName: name,
    });
  };

  const handlePromoteUser = (id: number, name?: string) => {
    setDialogConfig({
      isOpen: true,
      title: "Promouvoir en administrateur",
      description: `Voulez-vous promouvoir ${name || "cet utilisateur"} en administrateur ?`,
      actionLabel: "Promouvoir",
      actionVariant: "default",
      onConfirm: async () => {
        await promoteAdminUserMutation.mutateAsync(id);
      },
    });
  };

  const handleDemoteUser = (id: number, name?: string) => {
    setDialogConfig({
      isOpen: true,
      title: "Rétrograder l'administrateur",
      description: `Voulez-vous rétrograder ${name || "cet administrateur"} en utilisateur ?`,
      actionLabel: "Rétrograder",
      actionVariant: "destructive",
      onConfirm: async () => {
        await demoteAdminUserMutation.mutateAsync(id);
      },
    });
  };

  const handleUpdateOffer = async (
    id: number,
    data: Parameters<typeof updateAdminOfferMutation.mutateAsync>[0]["data"],
  ) => {
    await updateAdminOfferMutation.mutateAsync({ id, data });
  };

  const handleDeleteOffer = async (id: number) => {
    await deleteAdminOfferMutation.mutateAsync(id);
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteModal.userId) return;
    await deleteAdminUserMutation.mutateAsync(deleteModal.userId);
  };

  const handleBanUser = (
    id: number,
    type: "temporaire" | "definitif" | "unban",
    name?: string,
  ) => {
    if (type === "unban") {
      setDialogConfig({
        isOpen: true,
        title: "Réactiver le compte",
        description: `Voulez-vous réactiver le compte de ${name || "cet utilisateur"} ?`,
        actionLabel: "Réactiver",
        actionVariant: "default",
        onConfirm: async () => {
          await updateAdminUserMutation.mutateAsync({
            id,
            data: {
              banned_until: null,
              ban_reason: null,
            },
          });
        },
      });
      return;
    }

    setBanModal({
      isOpen: true,
      userId: id,
      userName: name,
      initialType: type,
    });
  };

  const handleConfirmBan = async (
    durationDays: number | null,
    reason: string,
  ) => {
    if (!banModal.userId) return;

    let banned_until: string | null = null;
    if (durationDays === null) {
      banned_until = "2099-12-31 23:59:59";
    } else {
      const date = new Date();
      date.setDate(date.getDate() + durationDays);
      banned_until = date.toISOString().slice(0, 19).replace("T", " ");
    }

    await updateAdminUserMutation.mutateAsync({
      id: banModal.userId,
      data: {
        banned_until,
        ban_reason: reason,
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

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
            <TabsTrigger
              value="offers"
              className="flex-none! rounded-none! border-0! border-b-2! border-transparent px-4 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!"
            >
              Offres
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <AdminOverviewTab
              user={user}
              usersCount={users.length}
              companiesCount={companies.length}
            />
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <AdminUsersTab
              users={users}
              currentUserId={user?.id}
              onPromoteUser={handlePromoteUser}
              onDemoteUser={handleDemoteUser}
              onBanUser={handleBanUser}
              onDeleteUser={handleDeleteUser}
            />
          </TabsContent>

          <TabsContent value="companies" className="space-y-4">
            <AdminCompaniesTab
              companies={companies}
              onBanUser={handleBanUser}
              onDeleteUser={handleDeleteUser}
            />
          </TabsContent>

          <TabsContent value="offers" className="space-y-4">
            <AdminOffersTab
              offers={offers}
              onUpdateOffer={handleUpdateOffer}
              onDeleteOffer={handleDeleteOffer}
            />
          </TabsContent>
        </Tabs>
      </main>

      <AlertDialog
        open={dialogConfig.isOpen}
        onOpenChange={(open: boolean) =>
          setDialogConfig((prev) => ({ ...prev, isOpen: open }))
        }
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogConfig.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {dialogConfig.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              Annuler
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmAction}
              disabled={isSubmitting}
              className={
                dialogConfig.actionVariant === "destructive"
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : ""
              }
            >
              {isSubmitting ? "En cours..." : dialogConfig.actionLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BanDialog
        isOpen={banModal.isOpen}
        onClose={() => setBanModal((prev) => ({ ...prev, isOpen: false }))}
        userId={banModal.userId}
        userName={banModal.userName}
        initialType={banModal.initialType}
        onConfirm={handleConfirmBan}
      />

      <DeleteAccountModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmDeleteUser}
        userName={deleteModal.userName}
      />
    </div>
  );
}
