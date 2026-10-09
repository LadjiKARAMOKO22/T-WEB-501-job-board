import { Link } from "react-router-dom";
import { Briefcase, ShieldCheck, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminHeaderProps {
  user: any;
  onLogout: () => void;
}

export function AdminHeader({ user, onLogout }: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-white px-4 md:px-6 shadow-sm">
      <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600">
        <Briefcase className="w-6 h-6" />
        <span className="hidden md:inline">JobBoard</span>
      </Link>
      <div className="w-px h-6 bg-slate-200 mx-2 hidden md:block"></div>
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
        <ShieldCheck className="w-5 h-5 text-indigo-600" />
        <span>Back Office</span>
      </div>

      <div className="ml-auto flex items-center gap-4">
        <div className="hidden md:flex flex-col text-right">
          <span className="text-sm font-medium text-slate-900">{user?.firstname} {user?.lastname}</span>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Admin</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onLogout} className="text-slate-500 hover:text-red-600">
          <LogOut className="w-4 h-4 mr-2 hidden sm:inline" />
          Déconnexion
        </Button>
      </div>
    </header>
  );
}
