const mongoose = require("mongoose");

const roundScoreSchema = new mongoose.Schema({
  round: Number,
  playerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  username: String,
  argument: String,
  scores: {
    logic: { type: Number, default: 0 },
    creativity: { type: Number, default: 0 },
    clarity: { type: Number, default: 0 },
    humor: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    feedback: { type: String, default: "" },
  },
});

const matchHistorySchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
    },
    mode: {
      type: String,
      enum: ["debate", "roast"],
    },
    topic: String,
    players: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        username: String,
      },
    ],
    roundScores: [roundScoreSchema],
    finalScores: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        username: String,
        totalScore: Number,
        xpEarned: Number,
      },
    ],
    winner: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      username: String,
    },
    crowdWinner: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      username: String,
    },
    totalReactions: { type: Number, default: 0 },
    peoplesChamp: { type: Boolean, default: false },
  },
  { timestamps: true },
);

module.exports = mongoose.model("MatchHistory", matchHistorySchema);
