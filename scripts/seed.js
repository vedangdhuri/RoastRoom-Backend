const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
require("dotenv").config();

const User = require("../models/User");
const Room = require("../models/Room");
const MatchHistory = require("../models/MatchHistory");

const dns = require("dns");

// Force IPv4 first to avoid the common Node.js 18+ DNS resolution issues
dns.setDefaultResultOrder("ipv4first");
// Explicitly set Google DNS to fix querySrv ECONNREFUSED issues on some networks natively in Node.js
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// DB connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("✅ MongoDB Connected for Seeding");
  } catch (err) {
    console.error("❌ Failed to connect to DB", err);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  await connectDB();

  try {
    console.log("🗑️ Clearing existing data...");
    await Promise.all([
      User.deleteMany({}),
      Room.deleteMany({}),
      MatchHistory.deleteMany({}),
    ]);

    console.log("🌱 Generating test users...");
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    const usersData = [
      {
        username: "Alice",
        email: "alice@test.com",
        password: hashedPassword,
        xp: 1200,
        wins: 5,
        totalMatches: 10,
        badges: ["Early Adopter"],
      },
      {
        username: "Bob",
        email: "bob@test.com",
        password: hashedPassword,
        xp: 450,
        wins: 1,
        totalMatches: 8,
        badges: [],
      },
      {
        username: "Charlie",
        email: "charlie@test.com",
        password: hashedPassword,
        xp: 2100,
        wins: 12,
        totalMatches: 15,
        badges: ["Roast Master"],
      },
      {
        username: "Diana",
        email: "diana@test.com",
        password: hashedPassword,
        xp: 0,
        wins: 0,
        totalMatches: 0,
        badges: [],
      },
      {
        username: "SpectatorTom",
        email: "tom@test.com",
        password: hashedPassword,
        xp: 850,
        wins: 3,
        totalMatches: 6,
        badges: ["Trendsetter"],
      },
    ];

    const users = await User.insertMany(usersData);
    // Force recalculate levels based on schema logic
    for (const u of users) {
      u.recalculateLevel();
      await u.save();
    }

    console.log(`✅ Created ${users.length} users. (Password: 'password123')`);

    const alice = users[0];
    const bob = users[1];
    const charlie = users[2];

    console.log("🎮 Generating active rooms...");
    const waitingRoom = await Room.create({
      roomId: uuidv4(),
      name: "Beginner's Roast",
      mode: "roast",
      topic: "Does pineapple belong on pizza?",
      status: "waiting",
      players: [{ userId: bob._id, username: bob.username, ready: true }],
      spectators: [],
      createdBy: bob._id,
    });
    console.log(`✅ Created active room (waiting for challenger).`);

    console.log("🏆 Generating match history...");
    await MatchHistory.create({
      roomId: "test-completed-room-uuid",
      mode: "debate",
      topic: "Is AI going to take over the world?",
      players: [
        { userId: alice._id, username: alice.username },
        { userId: charlie._id, username: charlie.username },
      ],
      roundScores: [
        {
          round: 1,
          playerId: alice._id,
          username: alice.username,
          argument:
            "AI lacks fundamental human consciousness and therefore cannot autonomously orchestrate a global takeover without human intervention.",
          scores: {
            logic: 8,
            creativity: 5,
            clarity: 9,
            humor: 2,
            total: 24,
            feedback: "Strong logic, but slightly dry delivery.",
          },
        },
        {
          round: 1,
          playerId: charlie._id,
          username: charlie.username,
          argument:
            "I mean, my toaster literally burned my bread yesterday on purpose. Skynet is real and it starts with breakfast accessories.",
          scores: {
            logic: 3,
            creativity: 10,
            clarity: 7,
            humor: 9,
            total: 29,
            feedback: "Hilarious and creative, though logically flawed.",
          },
        },
      ],
      finalScores: [
        {
          userId: alice._id,
          username: alice.username,
          totalScore: 24,
          xpEarned: 24,
        },
        {
          userId: charlie._id,
          username: charlie.username,
          totalScore: 29,
          xpEarned: 29,
        },
      ],
      winner: { userId: charlie._id, username: charlie.username },
      crowdWinner: { userId: alice._id, username: alice.username },
      peoplesChamp: true,
      totalReactions: 45,
    });
    console.log(`✅ Created completed match history.`);

    console.log("✨ Database seeding complete! Exit...");
    process.exit(0);
  } catch (err) {
    console.error("❌ Error during seeding:", err);
    process.exit(1);
  }
};

seedDatabase();
