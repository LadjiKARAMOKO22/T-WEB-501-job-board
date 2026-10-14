const express = require("express");
const router = express.Router();
const {
  getStudents,
  getRecruiters,
  getUser,
  updateUser,
  deleteUser,
} = require("../controllers/adminController");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

router.use(authMiddleware, adminMiddleware);

router.get("/students", getStudents);
router.get("/recruiters", getRecruiters);

router.get("/users/:id", getUser);
router.patch("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

module.exports = router;
