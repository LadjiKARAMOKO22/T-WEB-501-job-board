import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { type ChangeEvent, type SyntheticEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { AxiosError } from "axios";
import type { UserRole } from "../../types";
import { getPasswordValidationError } from "../../lib/passwordValidation";
import { PasswordRequirements } from "../../components/PasswordRequirements";

export default function RegisterPage() {
  const navigate = useNavigate();
  // Page d'où vient le visiteur (ex : l'offre à laquelle il voulait postuler)
  const from = (useLocation().state as { from?: string } | null)?.from;
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    phone: "",
    role: "STUDENT" as UserRole,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (
      !formData.firstname ||
      !formData.lastname ||
      !formData.email ||
      !formData.password
    ) {
      setErrorMessage("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    const passwordValidationError = getPasswordValidationError(
      formData.password,
    );
    if (passwordValidationError) {
      setErrorMessage(passwordValidationError);
      return;
    }

    try {
      setLoading(true);
      await register(formData);
      navigate(from ?? "/");
    } catch (error: unknown) {
      const axiosErr = error as AxiosError<{ message?: string }>;
      const message =
        axiosErr.response?.data?.message ||
        "Impossible de créer le compte. Veuillez vérifier vos informations.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] flex bg-slate-50 overflow-hidden">
      {/* Right Column - Branding/Image (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 relative overflow-hidden flex-col justify-between p-12 order-2">
        <div className="relative z-10">
          <Link
            to="/"
            className="flex items-center gap-2 text-white font-bold text-2xl"
          >
            <Briefcase className="w-8 h-8 text-blue-500" />
            <span>JobBoard</span>
          </Link>
          <div className="mt-16 max-w-lg">
            <h1 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
              Donnez un nouvel élan à votre carrière.
            </h1>
            <p className="mt-6 text-slate-300 text-lg leading-relaxed">
              Créez votre profil en quelques clics, postulez facilement et
              suivez vos candidatures depuis un tableau de bord unique.
            </p>
          </div>

          <div className="mt-12 space-y-5">
            <div className="flex items-center gap-4 text-slate-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <span className="text-lg">Des milliers d'offres exclusives</span>
            </div>
            <div className="flex items-center gap-4 text-slate-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <span className="text-lg">
                Contact direct avec les recruteurs
              </span>
            </div>
            <div className="flex items-center gap-4 text-slate-300">
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
              <span className="text-lg">
                Suivi de candidature en temps réel
              </span>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute bottom-1/4 -left-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl" />
      </div>

      {/* Left Column - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-24 bg-white order-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link
              to="/"
              className="flex items-center gap-2 font-bold text-2xl text-blue-600"
            >
              <Briefcase className="w-8 h-8" />
              <span>JobBoard</span>
            </Link>
          </div>

          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Inscription
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Vous avez déjà un compte ?{" "}
              <Link
                to="/login"
                state={{ from }}
                className="font-semibold text-blue-600 hover:text-blue-500 hover:underline"
              >
                Se connecter
              </Link>
            </p>
          </div>

          <div className="mt-8">
            {errorMessage && (
              <div className="mb-6 p-4 rounded-lg bg-red-50 flex items-start gap-3 text-red-700 text-sm border border-red-100">
                <AlertCircle className="w-5 h-5 shrink-0 text-red-600" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-3 mb-6">
                <Label className="text-sm font-semibold">Je suis un(e) :</Label>
                <div className="grid grid-cols-2 gap-3 ">
                  <div
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        role: "STUDENT" as UserRole,
                      }))
                    }
                    className={`cursor-pointer rounded-lg border-2 p-3 text-center transition-all ${
                      formData.role === "STUDENT"
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 hover:border-slate-300 text-slate-600"
                    }`}
                  >
                    <span className="block text-sm font-medium">Candidat</span>
                  </div>
                  <div
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        role: "RECRUITER" as UserRole,
                      }))
                    }
                    className={`cursor-pointer rounded-lg border-2 p-3 text-center transition-all ${
                      formData.role === "RECRUITER"
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-slate-200 hover:border-slate-300 text-slate-600"
                    }`}
                  >
                    <span className="block text-sm font-medium">Recruteur</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstname">Prénom *</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-400" />
                    </div>
                    <Input
                      id="firstname"
                      name="firstname"
                      type="text"
                      placeholder="Jean"
                      value={formData.firstname}
                      onChange={handleChange}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastname">Nom *</Label>
                  <Input
                    id="lastname"
                    name="lastname"
                    type="text"
                    placeholder="Dupont"
                    value={formData.lastname}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Adresse e-mail *</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="nom@exemple.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="phone">
                    Téléphone{" "}
                    <span className="text-slate-400 font-normal">
                      (Optionnel)
                    </span>
                  </Label>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="06 12 34 56 78"
                    value={formData.phone}
                    onChange={handleChange}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe *</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Min. 12 caractères (majuscule, minuscule, chiffre, symbole)"
                    value={formData.password}
                    onChange={handleChange}
                    className="pl-10 pr-10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {/* Bloc des exigences du mot de passe */}
                <PasswordRequirements
                  password={formData.password}
                  showWhenEmpty={true}
                />
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  className="w-full h-11"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Création en cours...
                    </>
                  ) : (
                    "Créer mon compte"
                  )}
                </Button>
                <p className="mt-4 text-xs text-center text-slate-500">
                  En créant un compte, vous acceptez nos conditions
                  d'utilisation et notre politique de confidentialité.
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
