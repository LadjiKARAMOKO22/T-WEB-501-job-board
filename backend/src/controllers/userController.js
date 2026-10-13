const userService = require("../services/userService");
const { validatePassword } = require("../utils/validators");

async function getProfile(req, res) {
  try {
    const userId = req.user.id;
    const profile = await userService.getUserProfile(userId);
    res.json(profile);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
}

async function updateProfile(req, res) {
  try {
    const userId = req.user.id;
    
    // Check if an image was uploaded
    let profilePicture = undefined;
    if (req.file) {
      profilePicture = `/uploads/${req.file.filename}`;
    }

    const updateData = {
      ...req.body,
    };
    if (profilePicture) {
        updateData.profile_picture = profilePicture;
    }

    // Clean up empty strings or undefined fields from body
    Object.keys(updateData).forEach(key => {
        if (updateData[key] === "undefined" || updateData[key] === "") {
            updateData[key] = null;
        }
    });

    const updatedProfile = await userService.updateUserProfile(userId, updateData);
    res.json(updatedProfile);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function deleteAccount(req, res) {
  try {
    const userId = req.user.id;
    await userService.deleteUserAccount(userId);
    res.json({ message: "Compte supprimé avec succès" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

async function updatePassword(req, res) {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Les champs mot de passe actuel et nouveau mot de passe sont requis" });
    }
    
    const passwordError = validatePassword(newPassword);
    if (passwordError) {
        return res.status(400).json({ message: passwordError });
    }

    await userService.updateUserPassword(userId, currentPassword, newPassword);
    res.json({ message: "Mot de passe mis à jour avec succès" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}

module.exports = {
  getProfile,
  updateProfile,
  deleteAccount,
  updatePassword
};
