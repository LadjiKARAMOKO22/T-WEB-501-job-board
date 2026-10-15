const express = require("express");
const router = express.Router();
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");
const authMiddleware = require("../middlewares/authMiddleware");

router.use(authMiddleware);

// "read-all" déclaré avant /:id pour ne pas être pris pour un id
router.get("/", getNotifications);
router.patch("/read-all", markAllAsRead);
router.patch("/:id/read", markAsRead);

module.exports = router;
