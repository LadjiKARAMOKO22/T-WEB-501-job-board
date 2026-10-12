import { User as UserIcon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AdminUserPhotoCardProps {
  userData: any;
  imageBaseUrl: string;
  onRemoveImage: () => void;
}

export function AdminUserPhotoCard({
  userData,
  imageBaseUrl,
  onRemoveImage,
}: AdminUserPhotoCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Photo de profil</CardTitle>
        <CardDescription>
          Vous pouvez retirer la photo de profil de l'utilisateur si elle est
          inappropriée.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex items-center gap-6">
        <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center border border-slate-200">
          {userData.profile_picture ? (
            <img
              src={`${imageBaseUrl}${userData.profile_picture}`}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <UserIcon className="w-10 h-10 text-slate-400" />
          )}
        </div>
        {userData.profile_picture && (
          <Button
            type="button"
            variant="destructive"
            onClick={onRemoveImage}
            className="flex gap-2"
          >
            <Trash2 size={16} />
            Retirer la photo
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
