const express = require("express");
const router = express.Router();
const {
  registerDeveloper,
  loginDeveloper,
  getDeveloperProfile,
  logoutDeveloper,
} = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

router.post("/register", registerDeveloper);
router.post("/login", loginDeveloper);
router.post("/logout", logoutDeveloper);
router.get("/me", protect, getDeveloperProfile);

module.exports = router;
