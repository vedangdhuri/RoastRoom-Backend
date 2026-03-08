const User = require("../models/User");

const BADGES = {
  FIRST_WIN: "first_win",
  FIVE_WINS: "five_wins",
  TEN_WINS: "ten_wins",
  ROAST_KING: "roast_king",
  DEBATE_LEGEND: "debate_legend",
  HIGH_SCORER: "high_scorer",
};

/**
 * Calculate XP earned for a match result.
 * @param {boolean} isWinner
 * @param {number} creativeScore - creativity score from AI (0-10)
 * @param {string} mode
 */
const calculateXP = (isWinner, creativeScore = 0, mode = "debate") => {
  let xp = isWinner ? 100 : 40;

  // Bonus for high creativity
  if (creativeScore >= 8) xp += 20;
  else if (creativeScore >= 6) xp += 10;

  // Bonus for roast mode
  if (mode === "roast" && isWinner) xp += 15;

  return xp;
};

/**
 * Calculate level from total XP.
 */
const calculateLevel = (xp) => Math.max(1, Math.floor(Math.sqrt(xp / 100)));

/**
 * Awards badges based on stats.
 * @param {object} user - Mongoose user document
 * @param {string} mode
 * @param {number} totalRoundScore
 */
const awardBadges = (user, mode, totalRoundScore) => {
  const newBadges = [];

  if (user.wins === 1 && !user.badges.includes(BADGES.FIRST_WIN)) {
    newBadges.push(BADGES.FIRST_WIN);
  }
  if (user.wins >= 5 && !user.badges.includes(BADGES.FIVE_WINS)) {
    newBadges.push(BADGES.FIVE_WINS);
  }
  if (user.wins >= 10 && !user.badges.includes(BADGES.TEN_WINS)) {
    newBadges.push(BADGES.TEN_WINS);
  }
  if (
    mode === "roast" &&
    user.wins >= 3 &&
    !user.badges.includes(BADGES.ROAST_KING)
  ) {
    newBadges.push(BADGES.ROAST_KING);
  }
  if (
    mode === "debate" &&
    user.wins >= 5 &&
    !user.badges.includes(BADGES.DEBATE_LEGEND)
  ) {
    newBadges.push(BADGES.DEBATE_LEGEND);
  }
  if (totalRoundScore >= 35 && !user.badges.includes(BADGES.HIGH_SCORER)) {
    newBadges.push(BADGES.HIGH_SCORER);
  }

  return newBadges;
};

/**
 * Update user XP, level, wins, and badges after a match.
 * @param {string} userId
 * @param {boolean} isWinner
 * @param {number} creativeScore
 * @param {string} mode
 * @param {number} totalRoundScore
 * @returns {object} Updated user fields
 */
const updateUserAfterMatch = async (
  userId,
  isWinner,
  creativeScore,
  mode,
  totalRoundScore,
) => {
  const user = await User.findById(userId);
  if (!user) return null;

  const xpEarned = calculateXP(isWinner, creativeScore, mode);
  user.xp += xpEarned;
  user.weeklyXp += xpEarned;
  user.level = calculateLevel(user.xp);
  user.totalMatches += 1;
  if (isWinner) user.wins += 1;

  const newBadges = awardBadges(user, mode, totalRoundScore);
  user.badges.push(...newBadges);

  await user.save();

  return { xpEarned, newBadges, updatedUser: user };
};

module.exports = { calculateXP, calculateLevel, updateUserAfterMatch, BADGES };
