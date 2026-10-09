const adminService = require("../services/adminService");

// Récupérer les candidats (role = STUDENT)
async function getStudents(req, res) {
  try {
    const students = await adminService.getAllStudents();
    return res.status(200).json({ students });
  } catch (error) {
    console.error("Erreur getStudents :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Récupérer les entreprises/recruteurs (role = RECRUITER)
async function getRecruiters(req, res) {
  try {
    const recruiters = await adminService.getAllRecruiters();
    return res.status(200).json({ recruiters });
  } catch (error) {
    console.error("Erreur getRecruiters :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

module.exports = {
  getStudents,
  getRecruiters,
};
