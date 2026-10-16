const userRepository = require("../repositories/userRepository");
const adminRepository = require("../repositories/adminRepository");

async function getAllStudents() {
  return await userRepository.findUsersByRoles(["STUDENT", "ADMIN"]);
}

async function getAllRecruiters() {
  return await userRepository.findUsersByRole("RECRUITER");
}

async function getAllOffersWithApplications() {
  const rows = await adminRepository.findOffersWithApplications();
  const offers = new Map();

  for (const row of rows) {
    if (!offers.has(row.id)) {
      offers.set(row.id, {
        id: row.id,
        title: row.title,
        description: row.description,
        city: row.city,
        contract_type: row.contract_type,
        salary_min: row.salary_min,
        salary_max: row.salary_max,
        working_time: row.working_time,
        isAvailable: Boolean(row.isAvailable),
        created_at: row.created_at,
        company_name: row.company_name,
        owner: {
          id: row.owner_id,
          firstname: row.owner_firstname,
          lastname: row.owner_lastname,
          email: row.owner_email,
        },
        applications: [],
      });
    }

    if (row.application_id !== null) {
      offers.get(row.id).applications.push({
        id: row.application_id,
        user_id: row.applicant_user_id,
        firstname: row.applicant_firstname,
        lastname: row.applicant_lastname,
        email: row.applicant_email,
        phone: row.applicant_phone,
        message: row.application_message,
        status: row.application_status,
        created_at: row.application_created_at,
      });
    }
  }

  return [...offers.values()];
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
  getAllOffersWithApplications,
  promoteUser,
  demoteUser,
};
