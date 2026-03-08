const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [20, "Username must not exceed 20 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    xp: {
      type: Number,
      default: 0,
    },
    weeklyXp: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    wins: {
      type: Number,
      default: 0,
    },
    totalMatches: {
      type: Number,
      default: 0,
    },
    badges: {
      type: [String],
      default: [],
    },
    avatar: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
);

// Recalculate level from XP
userSchema.methods.recalculateLevel = function () {
  this.level = Math.max(1, Math.floor(Math.sqrt(this.xp / 100)));
};

module.exports = mongoose.model("User", userSchema);
