const userRepository = require("../repositories/userRepository");

async function getAllStudents() {
  return await userRepository.findUsersByRole('STUDENT');
}

async function getAllRecruiters() {
  return await userRepository.findUsersByRole('RECRUITER');
}

module.exports = {
  getAllStudents,
  getAllRecruiters,
};
