const User = require("../models/User");
const MatchHistory = require("../models/MatchHistory");

// @desc   Get user profile
// @route  GET /api/users/profile/:id
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -email");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc   Get dashboard data for logged-in user
// @route  GET /api/users/dashboard
const getDashboard = async (req, res) => {
  try {
    const user = req.user;

    // Recent match history (last 10)
    const history = await MatchHistory.find({
      "players.userId": user._id,
    })
      .sort({ createdAt: -1 })
      .limit(10)
      .select("mode topic winner finalScores createdAt");

    const winRate =
      user.totalMatches > 0
        ? Math.round((user.wins / user.totalMatches) * 100)
        : 0;

    const nextLevelXp = Math.pow(user.level + 1, 2) * 100;
    const currentLevelXp = Math.pow(user.level, 2) * 100;
    const xpProgress = user.xp - currentLevelXp;
    const xpNeeded = nextLevelXp - currentLevelXp;
    const xpProgressPercent = Math.min(
      100,
      Math.round((xpProgress / xpNeeded) * 100),
    );

    res.json({
      user: {
        _id: user._id,
        username: user.username,
        xp: user.xp,
        weeklyXp: user.weeklyXp,
        level: user.level,
        wins: user.wins,
        totalMatches: user.totalMatches,
        badges: user.badges,
        winRate,
        xpProgressPercent,
        nextLevelXp,
        createdAt: user.createdAt,
      },
      recentMatches: history,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc   Get global leaderboard
// @route  GET /api/users/leaderboard?type=global|weekly
const getLeaderboard = async (req, res) => {
  try {
    const { type = "global" } = req.query;

    const sortField =
      type === "weekly" ? { weeklyXp: -1 } : { xp: -1, wins: -1 };

    const users = await User.find()
      .select("username xp weeklyXp level wins badges")
      .sort(sortField)
      .limit(50);

    const ranked = users.map((u, i) => ({
      rank: i + 1,
      _id: u._id,
      username: u.username,
      xp: type === "weekly" ? u.weeklyXp : u.xp,
      level: u.level,
      wins: u.wins,
      badges: u.badges,
    }));

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getProfile, getDashboard, getLeaderboard };
