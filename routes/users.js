const express = require("express");
const router = express.Router();
const {
  getProfile,
  getDashboard,
  getLeaderboard,
} = require("../controllers/userController");
const { protect } = require("../middleware/auth");

router.get("/profile/:id", getProfile);
router.get("/dashboard", protect, getDashboard);
router.get("/leaderboard", getLeaderboard);

module.exports = router;
