import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { useAuth } from "../../context/AuthContext";

export default function UnauthorizedPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-slate-50">
      <Card className="w-full max-w-md text-center shadow-lg border-0 bg-white">
        <CardHeader className="pt-10 pb-2">
          <div className="mx-auto w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
            <ShieldAlert className="w-10 h-10 text-red-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Accès Refusé
          </h1>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 mt-2">
            Vous n'avez pas les permissions nécessaires pour accéder à cette
            page.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pb-10">
          {!isAuthenticated ? (
            <Button
              asChild
              className="w-full h-11 bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              <Link to="/login">
                <LogIn className="mr-2 h-4 w-4" />
                Se connecter
              </Link>
            </Button>
          ) : (
            <Button
              asChild
              className="w-full h-11 bg-blue-600 hover:bg-blue-700"
              size="lg"
            >
              <Link to="/">Retour à l'accueil</Link>
            </Button>
          )}
          <Button asChild variant="outline" className="w-full h-11" size="lg">
            <button onClick={() => window.history.back()}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Page précédente
            </button>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
