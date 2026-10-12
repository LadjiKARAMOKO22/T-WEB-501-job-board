import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  FileUp,
  Loader2,
  Trash2,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { resumeApi } from "../../../api/resumeApi";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "../../../components/ui/attachment";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import type { Resume } from "../../../types";

const SERVER_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5001/api"
).replace(/\/api\/?$/, "");

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 Ko";
  const k = 1024;
  const sizes = ["Octets", "Ko", "Mo", "Go"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

const MAX_RESUMES = 5;

export function ResumeSection() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasReachedLimit = resumes.length >= MAX_RESUMES;

  const fetchResumes = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await resumeApi.getMyResumes();
      setResumes(data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Impossible de charger vos CVs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResumes();
  }, []);

  const handleFileValidationAndUpload = async (file: File) => {
    setError(null);
    setSuccess(null);

    // Vérification de la limite de 5 CVs
    if (resumes.length >= MAX_RESUMES) {
      setError(
        `Limite atteinte : vous ne pouvez enregistrer que ${MAX_RESUMES} CVs au maximum. Supprimez-en un pour en ajouter un nouveau.`,
      );
      return;
    }

    // Vérification stricte du format PDF
    const isPdfExt = file.name.toLowerCase().endsWith(".pdf");
    const isPdfMime = file.type === "application/pdf" || file.type === "";

    if (!isPdfExt || !isPdfMime) {
      setError(
        "Format de fichier non supporté. Veuillez importer un CV sous format PDF uniquement.",
      );
      return;
    }

    // Vérification de la taille max (10 Mo)
    if (file.size > 10 * 1024 * 1024) {
      setError(
        "Le fichier est trop volumineux. La taille maximale autorisée est de 10 Mo.",
      );
      return;
    }

    try {
      setUploading(true);
      const newResume = await resumeApi.uploadResume(file);
      setResumes((prev) => [newResume, ...prev]);
      setSuccess(`Le CV "${file.name}" a été ajouté avec succès.`);
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Une erreur est survenue lors du dépôt de votre CV.",
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileValidationAndUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasReachedLimit && !uploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (hasReachedLimit) {
      setError(
        `Vous avez déjà atteint le quota maximal de ${MAX_RESUMES} CVs.`,
      );
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileValidationAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDelete = async (resume: Resume) => {
    if (
      !window.confirm(
        `Voulez-vous vraiment supprimer le CV "${resume.original_name}" ?`,
      )
    ) {
      return;
    }

    try {
      setDeletingId(resume.id);
      setError(null);
      await resumeApi.deleteResume(resume.id);
      setResumes((prev) => prev.filter((r) => r.id !== resume.id));
      setSuccess("CV supprimé avec succès.");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Erreur lors de la suppression du CV.",
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <Card className="mt-8 border-slate-200 shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-slate-900">
              Gestion de mes CVs
            </CardTitle>
            <CardDescription className="text-slate-500 mt-1">
              Vous pouvez stocker jusqu'à {MAX_RESUMES} CVs pour adapter vos
              candidatures selon les offres.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                hasReachedLimit
                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                  : "bg-brand/10 text-brand"
              }`}
            >
              {resumes.length} / {MAX_RESUMES} CVs
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 flex items-center gap-3">
            <AlertCircle size={20} className="shrink-0 text-red-600" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {success && (
          <div className="p-4 bg-green-50 text-green-700 rounded-lg border border-green-200 flex items-center gap-3">
            <CheckCircle2 size={20} className="shrink-0 text-green-600" />
            <p className="text-sm font-medium">{success}</p>
          </div>
        )}

        {/* Placeholder / Dropzone pour importer un CV sous format PDF uniquement */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => {
            if (hasReachedLimit) {
              setError(
                `Quota de ${MAX_RESUMES} CVs atteint. Veuillez supprimer un CV ci-dessous pour en ajouter un nouveau.`,
              );
              return;
            }
            if (!uploading) fileInputRef.current?.click();
          }}
          className={`relative border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-all duration-200 ${
            hasReachedLimit
              ? "border-slate-300 bg-slate-100/70 cursor-not-allowed opacity-80"
              : isDragging
                ? "border-brand bg-brand/5 ring-4 ring-brand/10 cursor-pointer"
                : "border-slate-300 hover:border-brand/60 bg-slate-50/60 hover:bg-slate-50 cursor-pointer"
          } ${uploading ? "opacity-75 pointer-events-none" : ""}`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleInputChange}
            accept=".pdf,application/pdf"
            disabled={hasReachedLimit}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center ${
                hasReachedLimit
                  ? "bg-amber-100 text-amber-700"
                  : "bg-brand/10 text-brand"
              }`}
            >
              {uploading ? (
                <Loader2 className="animate-spin" size={26} />
              ) : (
                <FileUp size={26} />
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-800">
                {hasReachedLimit
                  ? `Quota maximal atteint (${MAX_RESUMES}/${MAX_RESUMES} CVs)`
                  : uploading
                    ? "Importation du CV en cours..."
                    : "Glissez-déposez votre CV ici ou cliquez pour parcourir"}
              </p>
              <p className="text-xs font-medium text-slate-500">
                {hasReachedLimit ? (
                  "Supprimez un CV existant ci-dessous pour pouvoir en déposer un nouveau."
                ) : (
                  <>
                    Format{" "}
                    <span className="font-semibold text-brand">
                      PDF uniquement
                    </span>{" "}
                    • Taille maximale : 10 Mo •{" "}
                    <span className="font-medium text-slate-700">
                      {MAX_RESUMES - resumes.length} emplacement(s) restant(s)
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium bg-white text-slate-600 border border-slate-200 shadow-2xs">
              <FileText size={14} className="text-red-500" />
              <span>Import sécurisé en PDF (Max {MAX_RESUMES})</span>
            </div>
          </div>
        </div>

        {/* Liste des CVs stockés */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-800">
              CVs enregistrés ({resumes.length} / {MAX_RESUMES})
            </h3>
            {resumes.length > 0 && (
              <span className="text-xs text-slate-500">
                Prêts pour vos candidatures
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8 text-slate-400 gap-2">
              <Loader2 className="animate-spin" size={18} />
              <span className="text-sm">Chargement de vos CVs...</span>
            </div>
          ) : resumes.length === 0 ? (
            <div className="rounded-lg border border-slate-100 bg-slate-50/50 p-6 text-center">
              <FileText className="mx-auto text-slate-300 mb-2" size={32} />
              <p className="text-sm font-medium text-slate-600">
                Aucun CV enregistré pour le moment.
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Déposez votre CV ci-dessus au format PDF pour pouvoir le
                sélectionner lors de vos candidatures.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {resumes.map((resume) => {
                const fileUrl = `${SERVER_URL}${resume.file_path}`;
                const formattedDate = new Date(
                  resume.created_at,
                ).toLocaleDateString("fr-FR", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                });

                return (
                  <Attachment
                    key={resume.id}
                    className="w-full flex-row items-center justify-between p-3.5 bg-white hover:bg-slate-50/80 transition-colors border border-slate-200 rounded-xl"
                  >
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <AttachmentMedia
                        variant="icon"
                        className="bg-red-50 text-red-600 border border-red-100 rounded-lg p-2"
                      >
                        <FileText size={20} />
                      </AttachmentMedia>

                      <AttachmentContent className="min-w-0">
                        <AttachmentTitle
                          title={resume.original_name}
                          className="text-sm font-medium text-slate-800 truncate"
                        >
                          {resume.original_name}
                        </AttachmentTitle>
                        <AttachmentDescription className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{formatFileSize(resume.file_size)}</span>
                          <span>•</span>
                          <span>Ajouté le {formattedDate}</span>
                        </AttachmentDescription>
                      </AttachmentContent>
                    </div>

                    <AttachmentActions className="gap-1.5 ml-3 shrink-0">
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-600 hover:text-brand hover:bg-brand/10 transition-colors"
                        title="Visualiser le CV"
                      >
                        <ExternalLink size={16} />
                      </a>

                      <AttachmentAction
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(resume)}
                        disabled={deletingId === resume.id}
                        className="text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer transition-colors"
                        title="Supprimer ce CV"
                      >
                        {deletingId === resume.id ? (
                          <Loader2 className="animate-spin" size={16} />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </AttachmentAction>
                    </AttachmentActions>
                  </Attachment>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
