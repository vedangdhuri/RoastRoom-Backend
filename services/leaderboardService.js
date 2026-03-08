const cron = require("node-cron");
const User = require("../models/User");

/**
 * Resets weeklyXp for all users every Sunday at midnight.
 */
const startLeaderboardReset = () => {
  // Every Sunday at midnight (server time)
  cron.schedule("0 0 * * 0", async () => {
    try {
      const result = await User.updateMany({}, { $set: { weeklyXp: 0 } });
      console.log(
        `[CRON] Weekly leaderboard reset: ${result.modifiedCount} users updated.`,
      );
    } catch (error) {
      console.error("[CRON] Weekly reset failed:", error.message);
    }
  });

  console.log("✅ Weekly leaderboard reset cron job started (Sundays 00:00)");
};

module.exports = { startLeaderboardReset };
