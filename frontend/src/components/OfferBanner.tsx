import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "cn";

interface OfferBannerProps {
  image: string | null | undefined;
  logo: string | null | undefined;
  company: string;
  /** Affiche le bouton retour en haut à gauche */
  onBack?: () => void;
  className?: string;
}

const ROUND_BUTTON =
  "grid h-11 w-11 place-items-center rounded-full bg-white text-slate-800 shadow-md transition hover:scale-105";

// Bandeau d'en-tête d'une offre : photo (ou dégradé de repli), logo de l'entreprise, retour
export default function OfferBanner({
  image,
  logo,
  company,
  onBack,
  className,
}: OfferBannerProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);

  const showImage = !!image && failedImage !== image;
  const showLogo = !!logo && failedLogo !== logo;

  return (
    <div
      className={cn(
        "relative h-48 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-light via-indigo-100 to-slate-200 md:h-72",
        className,
      )}
    >
      {showImage ? (
        <img
          src={image}
          alt=""
          onError={() => setFailedImage(image)}
          className="h-full w-full object-cover"
        />
      ) : (
        // Placeholder : motif discret avec l'initiale de l'entreprise en filigrane
        <div className="absolute inset-0 flex items-center justify-end overflow-hidden pr-10 opacity-60">
          <span className="select-none text-[10rem] font-extrabold leading-none text-white md:text-[14rem]">
            {company.trim()[0]?.toUpperCase()}
          </span>
        </div>
      )}

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Retour"
          className={cn(
            ROUND_BUTTON,
            "absolute left-4 top-4 md:left-8 md:top-8",
          )}
        >
          <ArrowLeft size={20} />
        </button>
      )}

      {/* Logo de l'entreprise dans un cartouche blanc, en bas à gauche */}
      <div className="absolute bottom-4 left-4 flex h-16 max-w-[60%] items-center rounded-lg bg-white px-4 shadow-md md:bottom-8 md:left-8 md:h-20 md:px-6">
        {showLogo ? (
          <img
            src={logo}
            alt={company}
            onError={() => setFailedLogo(logo)}
            className="max-h-10 max-w-full object-contain md:max-h-14"
          />
        ) : (
          <span className="truncate text-lg font-bold text-slate-800 md:text-xl">
            {company}
          </span>
        )}
      </div>
    </div>
  );
}
