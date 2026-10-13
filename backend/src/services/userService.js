const userRepository = require("../repositories/userRepository");
const bcrypt = require("bcryptjs");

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

async function updateUserPassword(userId, currentPassword, newPassword) {
  const userPasswordData = await userRepository.findUserPasswordById(userId);
  if (!userPasswordData) {
    throw new Error("Utilisateur non trouvé");
  }

  const isMatch = await bcrypt.compare(currentPassword, userPasswordData.password);
  if (!isMatch) {
    throw new Error("Mot de passe actuel incorrect");
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(newPassword, salt);

  const success = await userRepository.updateUser(userId, { password: hashedPassword });
  if (!success) {
    throw new Error("Erreur lors de la mise à jour du mot de passe");
  }
  return true;
}

module.exports = {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
  updateUserPassword
};
