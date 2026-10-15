import { AlertCircle, Loader2, Save, Trash2, Upload } from "lucide-react";
import { ChangeEvent, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  useUpdateProfile,
  useUpdatePassword,
  useDeleteAccount,
} from "../../hooks";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "../../context/AuthContext";
import { getPasswordValidationError } from "../../lib/passwordValidation";
import { PasswordRequirements } from "../../components/PasswordRequirements";
import { ResumeSection } from "./components/ResumeSection";
import { ProfileApplicationsTab } from "./components/ProfileApplicationsTab";
import { DeleteAccountModal } from "../../components/DeleteAccountModal";

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // Un recruteur ne postule pas : pas d'onglet « Mes candidatures »
  const showApplications = user?.role !== "RECRUITER";
  const requestedTab = searchParams.get("tab");
  const activeTab =
    requestedTab === "applications" && showApplications
      ? "applications"
      : "profile";
  const setActiveTab = (tab: string) => {
    setSearchParams({ tab });
  };

  const updateProfileMutation = useUpdateProfile();
  const updatePasswordMutation = useUpdatePassword();
  const deleteAccountMutation = useDeleteAccount();

  const [formData, setFormData] = useState({
    firstname: user?.firstname || "",
    lastname: user?.lastname || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });

  const [profilePicture, setProfilePicture] = useState<File | null>(null);

  const [previewImage, setPreviewImage] = useState<string | null>(
    user?.profile_picture
      ? `http://localhost:5001${user.profile_picture}`
      : null,
  );

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const loading = updateProfileMutation.isPending;
  const passwordLoading = updatePasswordMutation.isPending;
  const isDeletingAccount = deleteAccountMutation.isPending;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfilePicture(file);

      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const data = new FormData();
      data.append("firstname", formData.firstname);
      data.append("lastname", formData.lastname);
      data.append("email", formData.email);
      if (formData.phone) data.append("phone", formData.phone);
      if (formData.address) data.append("address", formData.address);
      if (profilePicture) data.append("profile_picture", profilePicture);

      const updatedUser = await updateProfileMutation.mutateAsync(data);
      updateUser(updatedUser);
      setSuccess("Vos informations ont été mises à jour avec succès.");

      // Auto-hide success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la mise à jour du profil",
      );
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    const passwordValidationError = getPasswordValidationError(
      passwordData.newPassword,
    );
    if (passwordValidationError) {
      setPasswordError(passwordValidationError);
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError("Les nouveaux mots de passe ne correspondent pas");
      return;
    }

    try {
      await updatePasswordMutation.mutateAsync({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      setPasswordSuccess("Mot de passe mis à jour avec succès.");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setTimeout(() => setPasswordSuccess(null), 3000);
    } catch (err: any) {
      setPasswordError(
        err.response?.data?.message ||
          "Erreur lors de la modification du mot de passe",
      );
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteAccountMutation.mutateAsync();
      logout();
      navigate("/");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la suppression du compte",
      );
    }
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Mon Profil
        </h1>
        <p className="text-slate-500 mt-2">
          Gérez vos informations personnelles et les paramètres de votre compte.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="w-full flex justify-start! border-b border-slate-200 bg-transparent! p-0 h-auto rounded-none mb-6 gap-2">
          <TabsTrigger
            value="profile"
            className="flex-none! rounded-none! border-0! border-b-2! border-transparent px-4 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!"
          >
            Informations
          </TabsTrigger>
          {showApplications && (
            <TabsTrigger
              value="applications"
              className="flex-none! rounded-none! border-0! border-b-2! border-transparent px-4 py-3 font-medium text-slate-500 hover:text-slate-900 data-active:border-black data-active:text-black data-active:shadow-none! data-active:bg-transparent!"
            >
              Mes candidatures
            </TabsTrigger>
          )}
        </TabsList>

        {/* ── Tab Informations ── */}
        <TabsContent value="profile" className="space-y-8">
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-md border border-red-200 flex items-center gap-3">
              <AlertCircle size={20} className="shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-50 text-green-700 rounded-md border border-green-200 flex items-center gap-3">
              <Save size={20} className="shrink-0" />
              <p className="text-sm font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <Card>
              {/* Photo de profil */}
              <CardHeader>
                <CardTitle>Photo de profil</CardTitle>
                <CardDescription>
                  Cette image sera affichée publiquement sur votre profil.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group shrink-0">
                  <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-200">
                    {previewImage ? (
                      <img
                        src={previewImage}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-3xl sm:text-4xl text-slate-400 font-semibold uppercase">
                        {user.firstname.charAt(0)}
                        {user.lastname.charAt(0)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col space-y-3 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 w-full sm:w-auto border-brand/20 text-brand hover:bg-brand-light cursor-pointer"
                  >
                    <Upload size={16} />
                    Changer la photo
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                  />
                  <p className="text-xs text-slate-500 text-center sm:text-left">
                    Formats acceptés : JPG, PNG, WEBP. Taille max : 5MB.
                  </p>
                </div>
              </CardContent>

              <div className="border-t" />

              {/* Informations Personnelles */}
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
                <CardDescription>
                  Mettez à jour vos informations de base.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="firstname">Prénom</Label>
                  <Input
                    id="firstname"
                    name="firstname"
                    value={formData.firstname}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastname">Nom</Label>
                  <Input
                    id="lastname"
                    name="lastname"
                    value={formData.lastname}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email">Adresse email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </CardContent>

              <div className="border-t" />

              {/* Coordonnées */}
              <CardHeader>
                <CardTitle>Coordonnées</CardTitle>
                <CardDescription>
                  Où les recruteurs peuvent-ils vous joindre ?
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="phone">Numéro de téléphone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Ex: 06 12 34 56 78"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Adresse postale</Label>
                  <Input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Ex: 12 rue de la Paix, 75000 Paris"
                  />
                </div>
              </CardContent>

              <CardFooter className="flex justify-end border-t pt-6 mt-6">
                <Button
                  type="submit"
                  disabled={loading}
                  className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <Save size={16} />
                  )}
                  {loading
                    ? "Enregistrement..."
                    : "Enregistrer les modifications"}
                </Button>
              </CardFooter>
            </Card>
          </form>

          {/* Gestion des CVs (rôle candidat uniquement) */}
          {user.role === "STUDENT" && <ResumeSection />}

          {/* Modification du mot de passe */}
          <Card>
            <CardHeader>
              <CardTitle>Sécurité du compte</CardTitle>
              <CardDescription>
                Modifiez votre mot de passe actuel.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {passwordError && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-md border border-red-200 flex items-center gap-3">
                  <AlertCircle size={20} className="shrink-0" />
                  <p className="text-sm font-medium">{passwordError}</p>
                </div>
              )}
              {passwordSuccess && (
                <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-md border border-green-200 flex items-center gap-3">
                  <Save size={20} className="shrink-0" />
                  <p className="text-sm font-medium">{passwordSuccess}</p>
                </div>
              )}
              <form
                id="passwordForm"
                onSubmit={handlePasswordSubmit}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label htmlFor="currentPassword">Mot de passe actuel</Label>
                  <Input
                    id="currentPassword"
                    name="currentPassword"
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                    <Input
                      id="newPassword"
                      name="newPassword"
                      type="password"
                      placeholder="Min. 12 caractères"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">
                      Confirmer le nouveau mot de passe
                    </Label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="Confirmez le nouveau mot de passe"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      required
                    />
                  </div>
                </div>

                {/* Bloc des exigences du mot de passe */}
                <PasswordRequirements password={passwordData.newPassword} />
              </form>
            </CardContent>
            <CardFooter className="flex justify-end border-t pt-6 mt-6 ">
              <Button
                type="submit"
                form="passwordForm"
                disabled={passwordLoading}
                className="flex items-center gap-2 bg-brand hover:bg-brand-dark text-white cursor-pointer"
              >
                {passwordLoading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : (
                  <Save size={16} />
                )}
                {passwordLoading
                  ? "Mise à jour..."
                  : "Modifier le mot de passe"}
              </Button>
            </CardFooter>
          </Card>

          {/* Zone Danger */}
          <Card className="border border-red-200">
            <CardHeader>
              <CardTitle>Zone dangereuse</CardTitle>
              <CardDescription>
                Une fois votre compte supprimé, vous ne pourrez pas revenir en
                arrière. Veuillez être certain de votre choix.
              </CardDescription>
            </CardHeader>
            <CardFooter className="flex justify-end border-t pt-6 mt-6 ">
              <Button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="flex gap-2 cursor-pointer bg-red-500 hover:bg-red-600 text-white"
              >
                <Trash2 size={16} />
                Supprimer mon compte définitivement
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* ── Tab Candidatures ── */}
        {showApplications && (
          <TabsContent value="applications" className="space-y-8">
            <ProfileApplicationsTab />
          </TabsContent>
        )}
      </Tabs>

      <DeleteAccountModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isSelf={true}
        loading={isDeletingAccount}
      />
    </div>
  );
}
