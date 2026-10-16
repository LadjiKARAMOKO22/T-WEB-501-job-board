import { Card } from "@/components/ui/card";
import { cn } from "cn";
import type { ReactNode } from "react";

interface KpiCardProps {
  icon: ReactNode;
  label: string;
  value: number;
  className?: string;
}

/** Tuile d'indicateur (icône colorée + valeur + libellé). */
export function KpiCard({ icon, label, value, className }: KpiCardProps) {
  return (
    <Card className="flex-row items-center gap-3 border-slate-200 p-4 shadow-sm">
      <div
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
          className,
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl leading-none font-bold text-slate-900">
          {value}
        </p>
        <p className="mt-1 truncate text-xs text-slate-500">{label}</p>
      </div>
    </Card>
  );
}
