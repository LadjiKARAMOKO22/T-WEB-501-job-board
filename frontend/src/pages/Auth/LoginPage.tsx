import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AxiosError } from "axios";
import {
  AlertCircle,
  Briefcase,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
} from "lucide-react";
import { type ChangeEvent, type SyntheticEvent, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  // Page d'où vient le visiteur (ex : l'offre à laquelle il voulait postuler)
  const from = (useLocation().state as { from?: string } | null)?.from;
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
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

    if (!formData.email || !formData.password) {
      setErrorMessage("Veuillez renseigner tous les champs.");
      return;
    }

    try {
      setLoading(true);
      const { user } = await login({
        email: formData.email,
        password: formData.password,
      });
      navigate(from ?? (user.role === "ADMIN" ? "/admin" : "/"));
    } catch (error: unknown) {
      const axiosErr = error as AxiosError<{ message?: string }>;
      const message =
        axiosErr.response?.data?.message ||
        "Impossible de se connecter. Vérifiez vos identifiants ou réessayez plus tard.";
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] flex bg-slate-50 overflow-hidden">
      {/* Left Column - Branding/Image (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-blue-600 relative overflow-hidden flex-col justify-between p-12">
        <div className="relative z-10">
          <Link
            to="/"
            className="flex items-center gap-2 text-white font-bold text-2xl"
          >
            <Briefcase className="w-8 h-8" />
            <span>JobBoard</span>
          </Link>
          <div className="mt-16 max-w-lg">
            <h1 className="text-4xl font-extrabold text-white tracking-tight leading-tight">
              Trouvez l'emploi qui vous correspond vraiment.
            </h1>
            <p className="mt-6 text-blue-100 text-lg leading-relaxed">
              Rejoignez des milliers de candidats et d'entreprises sur la
              plateforme de recrutement nouvelle génération.
            </p>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-blue-500/50 blur-3xl" />
        <div className="absolute top-1/4 -right-24 w-72 h-72 rounded-full bg-blue-400/40 blur-3xl" />
      </div>

      {/* Right Column - Form */}
      <div className="flex-1 flex flex-col justify-center px-4 sm:px-6 lg:flex-none lg:w-1/2 lg:px-20 xl:px-24 bg-white">
        <div className="mx-auto w-full max-w-sm lg:w-96">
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
              Connexion
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Vous n'avez pas de compte ?{" "}
              <Link
                to="/register"
                state={{ from }}
                className="font-semibold text-blue-600 hover:text-blue-500 hover:underline"
              >
                S'inscrire gratuitement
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

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Adresse e-mail</Label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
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
                  <Label htmlFor="password">Mot de passe</Label>
                  <a
                    href="#"
                    className="text-sm font-semibold text-blue-600 hover:text-blue-500"
                  >
                    Mot de passe oublié ?
                  </a>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="••••••••"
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
              </div>

              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connexion en cours...
                  </>
                ) : (
                  "Se connecter"
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
