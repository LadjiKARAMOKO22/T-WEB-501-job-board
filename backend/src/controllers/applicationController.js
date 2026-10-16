const db = require("../config/db");
const { findOffer, canManage } = require("./offerController");
const notificationService = require("../services/notificationService");
const resumeRepository = require("../repositories/resumeRepository");

const STATUSES = ["PENDING", "ACCEPTED", "REJECTED"];

// Message renvoyé (409) quand le candidat a déjà postulé, selon le statut de sa candidature
const ALREADY_APPLIED_MESSAGES = {
  PENDING: "Vous avez déjà postulé à cette offre : votre candidature est en cours d'examen.",
  ACCEPTED: "Votre candidature à cette offre a déjà été acceptée.",
  REJECTED: "Votre candidature à cette offre a été refusée : vous ne pouvez pas postuler à nouveau.",
};

// Postuler à une offre — visiteur (coordonnées saisies) ou utilisateur connecté
async function createApplication(req, res) {
  try {
    const { offer_id, firstName, lastName, email, phone, message, resume_id } = req.body;

    // Seuls les candidats (ou visiteurs) postulent : recruteurs et admins non
    if (req.user && req.user.role !== "STUDENT") {
      return res.status(403).json({ message: "Seuls les candidats peuvent postuler à une offre." });
    }

    if (!offer_id) {
      return res.status(400).json({ message: "L'offre est obligatoire." });
    }

    const [offers] = await db.query("SELECT id, isAvailable FROM offer WHERE id = ?", [offer_id]);
    if (offers.length === 0) {
      return res.status(404).json({ message: "Offre non trouvée." });
    }
    if (!offers[0].isAvailable) {
      return res.status(400).json({ message: "Cette offre n'est plus disponible." });
    }

    // Si connecté, on complète les champs manquants avec le profil
    let profile = {};
    if (req.user) {
      const [users] = await db.query("SELECT firstname, lastname, email, phone FROM User WHERE id = ?", [req.user.id]);
      profile = users[0] || {};
    }

    const applicant = {
      firstname: (firstName || profile.firstname || "").trim(),
      lastname: (lastName || profile.lastname || "").trim(),
      email: (email || profile.email || "").toLowerCase().trim(),
      phone: phone || profile.phone || null,
    };

    if (!applicant.firstname || !applicant.lastname || !applicant.email) {
      return res.status(400).json({ message: "Veuillez renseigner votre prénom, nom et email." });
    }

    // CV joint : réservé à un utilisateur connecté, et uniquement l'un de SES CVs
    let resumeId = null;
    if (resume_id) {
      if (!req.user) {
        return res.status(401).json({ message: "Connectez-vous pour joindre un CV." });
      }
      const resume = await resumeRepository.findResumeByIdAndUserId(resume_id, req.user.id);
      if (!resume) {
        return res.status(404).json({ message: "CV introuvable." });
      }
      resumeId = resume.id;
    }

    // Une seule candidature par offre : même email, ou même compte (même si l'email saisi diffère)
    const [existing] = await db.query(
      "SELECT id, status FROM application WHERE offer_id = ? AND (email = ? OR user_id = ?) LIMIT 1",
      [offer_id, applicant.email, req.user?.id || null]
    );
    if (existing.length > 0) {
      return res.status(409).json({ message: ALREADY_APPLIED_MESSAGES[existing[0].status] });
    }

    const [result] = await db.query(
      `INSERT INTO application (user_id, offer_id, firstname, lastname, email, phone, message, resume_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user?.id || null, offer_id, applicant.firstname, applicant.lastname, applicant.email, applicant.phone, message || null, resumeId]
    );

    return res.status(201).json({
      message: "Candidature envoyée !",
      application: { id: result.insertId, offer_id: Number(offer_id), status: "PENDING", ...applicant },
    });
  } catch (error) {
    console.error("Erreur createApplication :", error);
    return res.status(500).json({ message: "Erreur serveur lors de l'envoi de la candidature." });
  }
}

// Candidatures de l'utilisateur connecté
async function getMyApplications(req, res) {
  try {
    const [rows] = await db.query(
      `SELECT a.id, a.offer_id, a.message, a.status, a.created_at,
              o.title, o.city, o.contract_type, s.name AS company_name
       FROM application a
       JOIN offer o ON o.id = a.offer_id
       JOIN structure s ON s.id = o.structure_id
       WHERE a.user_id = ? OR a.email = ?
       ORDER BY a.created_at DESC`,
      [req.user.id, req.user.email]
    );
    return res.status(200).json(rows);
  } catch (error) {
    console.error("Erreur getMyApplications :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Candidatures reçues sur une offre (propriétaire de l'offre ou ADMIN)
async function getOfferApplications(req, res) {
  try {
    const offer = await findOffer(req.params.offerId);
    if (!offer) {
      return res.status(404).json({ message: "Offre non trouvée." });
    }
    if (!canManage(req.user, offer)) {
      return res.status(403).json({ message: "Vous ne pouvez consulter que les candidatures de vos offres." });
    }

    const [rows] = await db.query(
      `SELECT a.id, a.user_id, a.offer_id, a.firstname, a.lastname, a.email, a.phone,
              a.message, a.status, a.created_at,
              a.resume_id, r.original_name AS resume_name, r.file_path AS resume_path
       FROM application a
       LEFT JOIN resume r ON r.id = a.resume_id
       WHERE a.offer_id = ? ORDER BY a.created_at DESC`,
      [req.params.offerId]
    );

    return res.status(200).json(rows);
  } catch (error) {
    console.error("Erreur getOfferApplications :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

// Changer le statut d'une candidature (propriétaire de l'offre ou ADMIN)
async function updateApplicationStatus(req, res) {
  try {
    const { status } = req.body;
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `Statut invalide (${STATUSES.join(", ")}).` });
    }

    const [rows] = await db.query(
      `SELECT a.id, a.user_id, a.email, a.status, o.owner_id
       FROM application a JOIN offer o ON o.id = a.offer_id WHERE a.id = ?`,
      [req.params.id]
    );
    const application = rows[0];
    if (!application) {
      return res.status(404).json({ message: "Candidature non trouvée." });
    }
    if (!canManage(req.user, application)) {
      return res.status(403).json({ message: "Accès refusé." });
    }

    // Statut inchangé : rien à mettre à jour ni à notifier
    if (application.status === status) {
      return res.status(200).json({ message: "Statut inchangé.", id: application.id, status, notified: false });
    }

    await db.query("UPDATE application SET status = ? WHERE id = ?", [status, application.id]);

    // La décision est enregistrée même si la notification échoue
    let notified = false;
    try {
      notified = await notificationService.notifyApplicationStatusChange(application, status);
    } catch (notifyError) {
      console.error("Erreur notification candidature :", notifyError);
    }

    return res.status(200).json({ message: "Statut mis à jour.", id: application.id, status, notified });
  } catch (error) {
    console.error("Erreur updateApplicationStatus :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

module.exports = {
  createApplication,
  getMyApplications,
  getOfferApplications,
  updateApplicationStatus,
};
