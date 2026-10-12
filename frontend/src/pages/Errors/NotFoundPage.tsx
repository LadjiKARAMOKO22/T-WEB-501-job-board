import { useNavigate } from "react-router-dom";
import { SearchX, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 bg-slate-50">
      <Card className="w-full max-w-md text-center shadow-lg border-0 bg-white">
        <CardHeader className="pt-10 pb-2">
          <div className="mx-auto w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
            <SearchX className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
            404
          </h1>
          <h2 className="text-xl font-semibold text-slate-800 mt-2">
            Page introuvable
          </h2>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 mt-2">
            La page que vous recherchez semble avoir été déplacée, supprimée ou
            n'a jamais existé.
          </p>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 pb-10">
          <Button
            onClick={() => navigate("/")}
            className="w-full h-11"
            size="lg"
          >
            <Home className="mr-2 h-4 w-4" />
            Retour à l'accueil
          </Button>
          <Button
            onClick={() => window.history.back()}
            variant="outline"
            className="w-full h-11"
            size="lg"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Page précédente
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
