const db = require("../config/db");

// Récupérer les candidats (role = STUDENT)
async function getStudents(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT id, firstname, lastname, email, phone, create_at as date, 'Actif' as status FROM User WHERE role = 'STUDENT' ORDER BY create_at DESC"
    );
    // Note: status is mocked to 'Actif' for now as there's no status column in DB
    return res.status(200).json({ students: rows });
  } catch (error) {
    console.error("Erreur getStudents :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Récupérer les entreprises/recruteurs (role = RECRUITER)
async function getRecruiters(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT id, firstname, lastname, email, phone, create_at as date, 'Vérifié' as status FROM User WHERE role = 'RECRUITER' ORDER BY create_at DESC"
    );
    // Note: offers count could be JOINed from a Job table later.
    return res.status(200).json({ recruiters: rows });
  } catch (error) {
    console.error("Erreur getRecruiters :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

module.exports = {
  getStudents,
  getRecruiters,
};
