const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      default: uuidv4,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    mode: {
      type: String,
      enum: ["debate", "roast"],
      required: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    isPrivate: {
      type: Boolean,
      default: false,
    },
    password: {
      type: String,
      default: "",
    },
    players: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        username: String,
        socketId: String,
        ready: { type: Boolean, default: false },
      },
    ],
    spectators: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        username: String,
        socketId: String,
      },
    ],
    status: {
      type: String,
      enum: ["waiting", "active", "finished"],
      default: "waiting",
    },
    currentRound: {
      type: Number,
      default: 0,
    },
    maxRounds: {
      type: Number,
      default: 3,
    },
    currentTurn: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    crowdVotes: [
      {
        round: { type: Number, required: true },
        voterId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        votedForId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],
    reactionCounts: {
      fire: { type: Number, default: 0 },
      laugh: { type: Number, default: 0 },
      skull: { type: Number, default: 0 },
      tomato: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Room", roomSchema);
