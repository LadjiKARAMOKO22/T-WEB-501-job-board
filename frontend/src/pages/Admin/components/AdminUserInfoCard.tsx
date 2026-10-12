import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdminUserInfoCardProps {
  userData: any;
  saving: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function AdminUserInfoCard({
  userData,
  saving,
  onChange,
}: AdminUserInfoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Informations Personnelles</CardTitle>
        <CardDescription>
          Modifiez les informations de contact ou d'identité de l'utilisateur.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="firstname">Prénom</Label>
          <Input
            id="firstname"
            name="firstname"
            value={userData.firstname || ""}
            onChange={onChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastname">Nom</Label>
          <Input
            id="lastname"
            name="lastname"
            value={userData.lastname || ""}
            onChange={onChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Adresse email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            value={userData.email || ""}
            onChange={onChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Téléphone</Label>
          <Input
            id="phone"
            name="phone"
            value={userData.phone || ""}
            onChange={onChange}
          />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="address">Adresse postale</Label>
          <Input
            id="address"
            name="address"
            value={userData.address || ""}
            onChange={onChange}
          />
        </div>
      </CardContent>
      <CardFooter className="flex justify-end border-t pt-6">
        <Button
          type="submit"
          disabled={saving}
          className="bg-indigo-600 hover:bg-indigo-700 text-white"
        >
          {saving ? "Enregistrement..." : "Enregistrer les modifications"}
        </Button>
      </CardFooter>
    </Card>
  );
}
