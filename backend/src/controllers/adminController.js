const adminService = require("../services/adminService");
const userRepository = require("../repositories/userRepository");

async function getStudents(req, res) {
  try {
    const students = await adminService.getAllStudents();
    return res.status(200).json({ students });
  } catch (error) {
    console.error("Erreur getStudents :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

async function getRecruiters(req, res) {
  try {
    const recruiters = await adminService.getAllRecruiters();
    return res.status(200).json({ recruiters });
  } catch (error) {
    console.error("Erreur getRecruiters :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

async function getOffers(req, res) {
  try {
    const offers = await adminService.getAllOffersWithApplications();
    return res.status(200).json({ offers });
  } catch (error) {
    console.error("Erreur getOffers admin :", error);
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

async function promoteUser(req, res) {
  try {
    const user = await adminService.promoteUser(req.params.id);
    return res.status(200).json({ user });
  } catch (error) {
    console.error("Erreur promoteUser :", error);
    return res
      .status(error.statusCode || 500)
      .json({ message: error.message || "Erreur serveur." });
  }
}

async function demoteUser(req, res) {
  try {
    const user = await adminService.demoteUser(req.params.id, req.user.id);
    return res.status(200).json({ user });
  } catch (error) {
    console.error("Erreur demoteUser :", error);
    return res
      .status(error.statusCode || 500)
      .json({ message: error.message || "Erreur serveur." });
  }
}

async function getUser(req, res) {
  try {
    const id = req.params.id;
    const user = await userRepository.findUserById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Erreur serveur." });
  }
}

async function updateUser(req, res) {
  try {
    const id = req.params.id;
    const updateData = req.body;

    // Cleanup empty strings
    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === "undefined" || updateData[key] === "") {
        updateData[key] = null;
      }
    });

    const success = await userRepository.updateUser(id, updateData);
    if (!success)
      return res
        .status(404)
        .json({ message: "User not found or nothing updated" });

    const user = await userRepository.findUserById(id);
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function deleteUser(req, res) {
  try {
    const id = req.params.id;
    const success = await userRepository.deleteUser(id);
    if (!success) return res.status(404).json({ message: "User not found" });
    return res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = {
  getStudents,
  getRecruiters,
  getOffers,
  promoteUser,
  demoteUser,
  getUser,
  updateUser,
  deleteUser,
};
