const fs = require("fs");
const path = require("path");
const resumeRepository = require("../repositories/resumeRepository");

// Nombre maximum de CVs par candidat (même valeur que MAX_RESUMES côté front)
const MAX_RESUMES = 10;

async function getResumes(userId) {
  return await resumeRepository.findResumesByUserId(userId);
}

async function addResume(userId, file) {
  if (!file) {
    const error = new Error("Aucun fichier n'a été fourni.");
    error.status = 400;
    throw error;
  }

  // Vérifier la limite maximale de CVs par candidat
  const count = await resumeRepository.countResumesByUserId(userId);
  if (count >= MAX_RESUMES) {
    if (file.path && fs.existsSync(file.path)) {
      try {
        fs.unlinkSync(file.path);
      } catch (err) {
        console.warn("Impossible de nettoyer le fichier après dépassement de quota :", err.message);
      }
    }
    const error = new Error(
      `Vous avez atteint la limite maximale de ${MAX_RESUMES} CVs. Veuillez supprimer un CV existant pour en ajouter un nouveau.`
    );
    error.status = 400;
    throw error;
  }

  const filePath = `/uploads/${file.filename}`;
  const originalName = file.originalname;
  const fileSize = file.size;

  const newResume = await resumeRepository.createResume({
    userId,
    originalName,
    filePath,
    fileSize,
  });

  return newResume;
}

async function deleteResume(id, userId) {
  const resume = await resumeRepository.findResumeByIdAndUserId(id, userId);
  if (!resume) {
    const error = new Error("CV introuvable ou vous n'êtes pas autorisé à le supprimer.");
    error.status = 404;
    throw error;
  }

  // Supprimer le fichier physique du disque s'il existe
  if (resume.file_path) {
    const diskPath = path.join(__dirname, "../../", resume.file_path);
    if (fs.existsSync(diskPath)) {
      try {
        fs.unlinkSync(diskPath);
      } catch (err) {
        console.warn("Impossible de supprimer le fichier physique du CV :", diskPath, err.message);
      }
    }
  }

  await resumeRepository.deleteResume(id, userId);
  return { message: "CV supprimé avec succès." };
}

module.exports = {
  getResumes,
  addResume,
  deleteResume,
};
