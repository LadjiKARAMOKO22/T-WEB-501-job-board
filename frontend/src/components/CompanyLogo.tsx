import { useState } from "react";
import { Building2 } from "lucide-react";
import { cn } from "cn";

interface CompanyLogoProps {
  logo: string | null | undefined;
  company: string;
  className?: string;
}

// Logo de l'entreprise, avec repli sur son initiale si l'image est absente ou introuvable
export default function CompanyLogo({
  logo,
  company,
  className,
}: CompanyLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = !!logo && failedSrc !== logo;
  const initial = company.trim()[0]?.toUpperCase();

  return (
    <div
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-xl bg-brand-light font-bold text-brand",
        className,
      )}
    >
      {showImage ? (
        <img
          src={logo}
          alt={company}
          onError={() => setFailedSrc(logo)}
          className="h-full w-full object-cover"
        />
      ) : (
        (initial ?? <Building2 size={20} />)
      )}
    </div>
  );
}
