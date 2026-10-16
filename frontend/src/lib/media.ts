// Doit rester identique à la limite multer de backend/src/routes/offerRoutes.js
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 Mo
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const IMAGE_ACCEPT = IMAGE_TYPES.join(",");

export const SERVER_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001/api"
).replace(/\/api\/?$/, "");

/**
 * URL affichable d'une image : les fichiers envoyés ("/uploads/xxx") sont servis par l'API,
 * les autres chemins (images du dossier public, URLs absolues) sont renvoyés tels quels.
 */
export function getMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return path.startsWith("/uploads/") ? `${SERVER_URL}${path}` : path;
}

/**
 * Vérifie qu'un fichier peut être envoyé comme image.
 * Renvoie le message d'erreur à afficher, ou null si le fichier est valide.
 */
export function validateImageFile(file: File): string | null {
  if (!IMAGE_TYPES.includes(file.type)) {
    return "Format non supporté. Utilisez une image JPEG, PNG ou WebP.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "L'image est trop volumineuse. La taille maximale autorisée est de 5 Mo.";
  }
  return null;
}
