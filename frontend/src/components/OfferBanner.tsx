import { useState } from "react";
import { ArrowLeft, Check, Heart, Share2 } from "lucide-react";
import { cn } from "cn";

interface OfferBannerProps {
  image: string | null | undefined;
  logo: string | null | undefined;
  company: string;
  /** Affiche le bouton retour en haut à gauche */
  onBack?: () => void;
  /** Affiche les boutons partager / favori (désactivé dans l'aperçu recruteur) */
  showActions?: boolean;
  className?: string;
}

const ROUND_BUTTON =
  "grid h-11 w-11 place-items-center rounded-full bg-white text-slate-800 shadow-md transition hover:scale-105";

// Bandeau d'en-tête d'une offre : photo (ou dégradé de repli), logo de l'entreprise, actions
export default function OfferBanner({
  image,
  logo,
  company,
  onBack,
  showActions = true,
  className,
}: OfferBannerProps) {
  const [failedImage, setFailedImage] = useState<string | null>(null);
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  const showImage = !!image && failedImage !== image;
  const showLogo = !!logo && failedLogo !== logo;

  // Partage natif sur mobile, sinon copie du lien
  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: document.title, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

      {showActions && (
        <div className="absolute right-4 top-4 flex gap-3 md:right-8 md:top-8">
          <button
            type="button"
            onClick={share}
            aria-label={copied ? "Lien copié" : "Partager"}
            className={ROUND_BUTTON}
          >
            {copied ? (
              <Check size={18} className="text-emerald-600" />
            ) : (
              <Share2 size={18} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSaved(!saved)}
            aria-label="Sauvegarder"
            className={ROUND_BUTTON}
          >
            <Heart
              size={18}
              className={saved ? "fill-red-500 text-red-500" : undefined}
            />
          </button>
        </div>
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
