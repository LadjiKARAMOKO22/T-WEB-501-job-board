import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  ArrowLeft,
  Home,
  Save,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { adminApi } from "../../api/adminApi";

import { AdminUserPhotoCard } from "./components/AdminUserPhotoCard";
import { AdminUserInfoCard } from "./components/AdminUserInfoCard";

export default function AdminUserPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      adminApi
        .getUser(id)
        .then((data) => {
          setUserData(data);
          setLoading(false);
        })
        .catch((err) => {
          setError("Impossible de charger l'utilisateur.");
          console.log(err);
          setLoading(false);
        });
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const updatePayload = {
        firstname: userData.firstname,
        lastname: userData.lastname,
        email: userData.email,
        phone: userData.phone,
        address: userData.address,
        profile_picture: userData.profile_picture,
      };

      const updated = await adminApi.updateUser(id!, updatePayload);
      setUserData(updated);
      setSuccess("Utilisateur mis à jour avec succès.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Erreur lors de la mise à jour");
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveImage = () => {
    if (
      window.confirm(
        "Voulez-vous vraiment supprimer la photo de profil de cet utilisateur ?",
      )
    ) {
      setUserData((prev: any) => ({ ...prev, profile_picture: null }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        Chargement...
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-red-500">
        Utilisateur introuvable.
      </div>
    );
  }

  const API_BASE_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5001/api";
  const IMAGE_BASE_URL = API_BASE_URL.replace("/api", "");

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-4 md:px-6 shadow-sm">
        <Link
          to="/admin"
          className="flex items-center gap-2 font-bold text-xl text-blue-600"
        >
          <ShieldCheck className="w-6 h-6 text-indigo-600" />
          <span className="hidden md:inline">Administration</span>
        </Link>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full">
        <div className="mb-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/admin">
                  <Home className="w-4 h-4" />
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/admin">
                  Candidats & Entreprises
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>
                  {userData.firstname} {userData.lastname}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" onClick={() => navigate(-1)} size="icon">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-2xl font-bold text-slate-900">
            Profil Utilisateur (Admin)
          </h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-md border border-red-200 flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-md border border-green-200 flex items-center gap-3">
            <Save size={20} className="shrink-0" />
            <p className="text-sm font-medium">{success}</p>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <AdminUserPhotoCard 
            userData={userData} 
            imageBaseUrl={IMAGE_BASE_URL} 
            onRemoveImage={handleRemoveImage} 
          />
          <AdminUserInfoCard 
            userData={userData} 
            saving={saving} 
            onChange={handleChange} 
          />
        </form>
      </main>
    </div>
  );
}
