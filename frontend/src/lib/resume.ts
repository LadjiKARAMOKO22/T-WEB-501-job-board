// Doit rester identique à MAX_RESUMES dans backend/src/services/resumeService.js
export const MAX_RESUMES = 10;

const MAX_RESUME_SIZE = 10 * 1024 * 1024; // 10 Mo

const SERVER_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001/api"
).replace(/\/api\/?$/, "");

/** URL publique d'un CV à partir de son file_path ("/uploads/xxx.pdf") */
export const getResumeUrl = (filePath: string) => `${SERVER_URL}${filePath}`;

/**
 * Vérifie qu'un fichier peut être envoyé comme CV.
 * Renvoie le message d'erreur à afficher, ou null si le fichier est valide.
 */
export function validateResumeFile(file: File): string | null {
  const isPdfExt = file.name.toLowerCase().endsWith(".pdf");
  const isPdfMime = file.type === "application/pdf" || file.type === "";

  if (!isPdfExt || !isPdfMime) {
    return "Format de fichier non supporté. Veuillez importer un CV sous format PDF uniquement.";
  }

  if (file.size > MAX_RESUME_SIZE) {
    return "Le fichier est trop volumineux. La taille maximale autorisée est de 10 Mo.";
  }

  return null;
}
