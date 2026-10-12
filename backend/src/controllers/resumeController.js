const resumeService = require("../services/resumeService");

async function getMyResumes(req, res) {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Seuls les candidats peuvent gérer leurs CVs." });
    }

    const resumes = await resumeService.getResumes(req.user.id);
    return res.status(200).json({ resumes });
  } catch (error) {
    console.error("Erreur getMyResumes :", error);
    return res.status(error.status || 500).json({ message: error.message || "Erreur serveur" });
  }
}

async function uploadResume(req, res) {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Seuls les candidats peuvent déposer un CV." });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Veuillez sélectionner un fichier CV au format PDF." });
    }

    const resume = await resumeService.addResume(req.user.id, req.file);
    return res.status(201).json({
      message: "CV importé avec succès.",
      resume,
    });
  } catch (error) {
    console.error("Erreur uploadResume :", error);
    return res.status(error.status || 400).json({ message: error.message || "Erreur lors de l'import du CV" });
  }
}

async function deleteResume(req, res) {
  try {
    if (req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Seuls les candidats peuvent supprimer un CV." });
    }

    const { id } = req.params;
    const result = await resumeService.deleteResume(id, req.user.id);
    return res.status(200).json(result);
  } catch (error) {
    console.error("Erreur deleteResume :", error);
    return res.status(error.status || 400).json({ message: error.message || "Erreur lors de la suppression du CV" });
  }
}

module.exports = {
  getMyResumes,
  uploadResume,
  deleteResume,
};
