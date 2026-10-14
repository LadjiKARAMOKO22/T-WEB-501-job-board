const express = require("express");
const multer = require("multer");
const path = require("path");
const userController = require("../controllers/userController");
const authMiddleware = require("../middlewares/authMiddleware");

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname),
    );
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(
      path.extname(file.originalname).toLowerCase(),
    );

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error("Seules les images sont autorisées (jpeg, jpg, png, webp)"));
  },
});

router.get("/profile", authMiddleware, userController.getProfile);
router.patch(
  "/profile",
  authMiddleware,
  upload.single("profile_picture"),
  userController.updateProfile,
);
router.patch(
  "/profile/password",
  authMiddleware,
  userController.updatePassword,
);
router.delete("/profile", authMiddleware, userController.deleteAccount);

module.exports = router;
