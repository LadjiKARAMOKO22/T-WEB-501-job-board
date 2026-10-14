const userRepository = require("../repositories/userRepository");

async function getAllStudents() {
  return await userRepository.findUsersByRoles(["STUDENT", "ADMIN"]);
}

async function getAllRecruiters() {
  return await userRepository.findUsersByRole("RECRUITER");
}

async function promoteUser(id) {
  const user = await userRepository.findUserById(id);
  if (!user) {
    const error = new Error("Utilisateur non trouvé");
    error.statusCode = 404;
    throw error;
  }

  if (user.role === "ADMIN") {
    const error = new Error("Cet utilisateur est déjà administrateur");
    error.statusCode = 409;
    throw error;
  }

  const success = await userRepository.promoteUser(id);
  if (!success) {
    const error = new Error("Impossible de promouvoir cet utilisateur");
    error.statusCode = 500;
    throw error;
  }

  return userRepository.findUserById(id);
}

async function demoteUser(id, currentUserId) {
  const user = await userRepository.findUserById(id);
  if (!user) {
    const error = new Error("Utilisateur non trouvé");
    error.statusCode = 404;
    throw error;
  }

  if (String(id) === String(currentUserId)) {
    const error = new Error(
      "Vous ne pouvez pas rétrograder votre propre compte",
    );
    error.statusCode = 409;
    throw error;
  }

  if (user.role !== "ADMIN") {
    const error = new Error("Cet utilisateur n'est pas administrateur");
    error.statusCode = 409;
    throw error;
  }

  const success = await userRepository.demoteUser(id);
  if (!success) {
    const error = new Error("Impossible de rétrograder cet utilisateur");
    error.statusCode = 500;
    throw error;
  }

  return userRepository.findUserById(id);
}

module.exports = {
  getAllStudents,
  getAllRecruiters,
  promoteUser,
  demoteUser,
};
