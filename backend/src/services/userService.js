const userRepository = require("../repositories/userRepository");

async function getUserProfile(userId) {
  const user = await userRepository.findUserById(userId);
  if (!user) {
    throw new Error("Utilisateur non trouvé");
  }
  return user;
}

async function updateUserProfile(userId, updateData) {
  const success = await userRepository.updateUser(userId, updateData);
  if (!success) {
    throw new Error("Erreur lors de la mise à jour du profil");
  }
  return userRepository.findUserById(userId);
}

async function deleteUserAccount(userId) {
  const success = await userRepository.deleteUser(userId);
  if (!success) {
    throw new Error("Erreur lors de la suppression du compte");
  }
  return true;
}

module.exports = {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount
};
