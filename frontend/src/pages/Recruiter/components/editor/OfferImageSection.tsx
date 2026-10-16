import { Button } from "@/components/ui/button";
import { IMAGE_ACCEPT, getMediaUrl } from "@/lib/media";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { FormSection } from "./formControls";

interface OfferImageSectionProps {
  /** Chemin de l'image de bandeau ("" si aucune) */
  image: string;
  isUploading: boolean;
  error: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}

export function OfferImageSection({
  image,
  isUploading,
  error,
  onUpload,
  onRemove,
}: OfferImageSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = getMediaUrl(image);
  const showImage = !!src && failedSrc !== src;

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onUpload(file);
    event.target.value = ""; // permet de re-sélectionner le même fichier
  };

  return (
    <FormSection title="Image de bandeau">
      <input
        ref={inputRef}
        id="offer-image"
        type="file"
        accept={IMAGE_ACCEPT}
        onChange={handleFile}
        className="hidden"
      />

      {image ? (
        <div className="space-y-2">
          <div className="relative h-36 overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-brand-light via-indigo-100 to-slate-200">
            {showImage ? (
              <img
                src={src}
                alt="Bandeau de l'offre"
                onError={() => setFailedSrc(src)}
                className="h-full w-full object-cover"
              />
            ) : (
              <p className="grid h-full place-items-center text-sm text-slate-500">
                Image introuvable
              </p>
            )}
            {isUploading && (
              <div className="absolute inset-0 grid place-items-center bg-white/70">
                <Loader2 className="h-6 w-6 animate-spin text-brand" />
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
            >
              <ImagePlus className="h-4 w-4" />
              Changer
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onRemove}
              disabled={isUploading}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              Retirer
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="flex h-36 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 text-slate-500 transition-colors hover:border-brand/40 hover:bg-brand-light/40 disabled:cursor-wait"
        >
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-brand" />
          ) : (
            <ImagePlus className="h-6 w-6 text-brand" />
          )}
          <span className="text-sm font-medium text-slate-700">
            {isUploading ? "Envoi en cours…" : "Ajouter une image"}
          </span>
          <span className="text-xs text-slate-400">
            JPEG, PNG ou WebP · 5 Mo max · format paysage conseillé
          </span>
        </button>
      )}

      {error ? (
        <p role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : (
        <p className="text-xs text-slate-400">
          Affichée en haut de la page de l'offre. Sans image, un bandeau aux
          couleurs du site est utilisé.
        </p>
      )}
    </FormSection>
  );
}
