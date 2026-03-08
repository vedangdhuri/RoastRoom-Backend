const Room = require("../models/Room");
const MatchHistory = require("../models/MatchHistory");
const { scoreArgument } = require("../services/aiScoring");
const { updateUserAfterMatch } = require("../services/xpService");
const { clean, isProfane } = require("../utils/profanityFilter");

// Per-room timer references
const roomTimers = {};

const ROUND_TIME = {
  debate: 60,
  roast: 30,
};

/**
 * Clear and stop an active room timer
 */
const clearRoomTimer = (roomId) => {
  if (roomTimers[roomId]) {
    clearInterval(roomTimers[roomId]);
    delete roomTimers[roomId];
  }
};

/**
 * Start a countdown timer for a room round
 */
const startRoundTimer = (io, roomId, mode, onEnd) => {
  clearRoomTimer(roomId);
  const duration = ROUND_TIME[mode] || 60;
  let timeLeft = duration;

  io.to(roomId).emit("timer-tick", { timeLeft });

  roomTimers[roomId] = setInterval(() => {
    timeLeft--;
    io.to(roomId).emit("timer-tick", { timeLeft });

    if (timeLeft <= 0) {
      clearRoomTimer(roomId);
      onEnd();
    }
  }, 1000);
};

module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ─── JOIN ROOM ─────────────────────────────────────────
    socket.on(
      "join-room",
      async ({ roomId, userId, username, asSpectator = false }) => {
        try {
          const room = await Room.findOne({ roomId });
          if (!room) {
            socket.emit("error", { message: "Room not found" });
            return;
          }

          socket.join(roomId);
          socket.data.roomId = roomId;
          socket.data.userId = userId;
          socket.data.username = username;

          if (asSpectator || room.players.length >= 2) {
            // Add as spectator
            const alreadySpectating = room.spectators.some(
              (s) => s.userId?.toString() === userId,
            );
            if (!alreadySpectating) {
              room.spectators.push({ userId, username, socketId: socket.id });
              await room.save();
            }
            socket.emit("joined-as-spectator", { room });
            io.to(roomId).emit("spectator-joined", { username });
          } else {
            // Add as player
            const existingPlayer = room.players.find(
              (p) => p.userId?.toString() === userId,
            );
            if (existingPlayer) {
              existingPlayer.socketId = socket.id;
            } else {
              if (room.players.length < 2) {
                room.players.push({
                  userId,
                  username,
                  socketId: socket.id,
                  ready: false,
                });
              }
            }
            await room.save();

            socket.emit("joined-room", { room });
            io.to(roomId).emit("player-joined", {
              players: room.players,
              username,
            });

            // Auto-start when 2 players are ready
            if (room.players.length === 2 && room.status === "waiting") {
              room.status = "active";
              room.currentRound = 1;
              room.currentTurn = room.players[0].userId;
              await room.save();

              io.to(roomId).emit("game-start", {
                round: 1,
                maxRounds: room.maxRounds,
                topic: room.topic,
                mode: room.mode,
                currentTurn: room.players[0].userId,
              });

              // Start timer
              startRoundTimer(io, roomId, room.mode, () => {
                io.to(roomId).emit("round-timeout", {
                  round: room.currentRound,
                });
              });
            }
          }
        } catch (err) {
          console.error("join-room error:", err.message);
          socket.emit("error", { message: "Failed to join room" });
        }
      },
    );

    // ─── SEND MESSAGE / ARGUMENT ────────────────────────────
    socket.on(
      "send-message",
      async ({ roomId, userId, username, message, isArgument = false }) => {
        try {
          if (!message || message.trim().length === 0) return;
          if (message.length > 1000) {
            socket.emit("error", {
              message: "Message too long (max 1000 chars)",
            });
            return;
          }

          const cleanedMessage = clean(message.trim());

          const msgPayload = {
            id: Date.now() + Math.random(),
            userId,
            username,
            message: cleanedMessage,
            isArgument,
            timestamp: new Date().toISOString(),
          };

          io.to(roomId).emit("new-message", msgPayload);

          // If it's a formal argument submission, trigger AI scoring
          if (isArgument) {
            const room = await Room.findOne({ roomId });
            if (!room) return;

            io.to(roomId).emit("scoring-start", { username });

            const scores = await scoreArgument(
              cleanedMessage,
              room.mode,
              room.topic,
            );

            io.to(roomId).emit("round-scored", {
              userId,
              username,
              round: room.currentRound,
              scores,
            });

            // Advance turn to other player
            const otherPlayer = room.players.find(
              (p) => p.userId?.toString() !== userId,
            );
            if (otherPlayer && room.currentTurn?.toString() === userId) {
              room.currentTurn = otherPlayer.userId;
              await room.save();

              io.to(roomId).emit("turn-change", {
                currentTurn: otherPlayer.userId,
              });

              // Restart timer for other player
              startRoundTimer(io, roomId, room.mode, () => {
                io.to(roomId).emit("round-timeout", {
                  round: room.currentRound,
                });
              });
            }
          }
        } catch (err) {
          console.error("send-message error:", err.message);
        }
      },
    );

    // ─── TYPING INDICATOR ──────────────────────────────────
    socket.on("typing", ({ roomId, username, isTyping }) => {
      socket.to(roomId).emit("user-typing", { username, isTyping });
    });

    // ─── NEXT ROUND ────────────────────────────────────────
    socket.on("next-round", async ({ roomId }) => {
      try {
        const room = await Room.findOne({ roomId });
        if (!room) return;

        clearRoomTimer(roomId);

        if (room.currentRound >= room.maxRounds) {
          // Game over — collect scores, determine winner
          io.to(roomId).emit("game-over-start", {});
        } else {
          room.currentRound += 1;
          room.currentTurn = room.players[0].userId;
          await room.save();

          io.to(roomId).emit("round-start", {
            round: room.currentRound,
            maxRounds: room.maxRounds,
            currentTurn: room.players[0].userId,
          });

          startRoundTimer(io, roomId, room.mode, () => {
            io.to(roomId).emit("round-timeout", { round: room.currentRound });
          });
        }
      } catch (err) {
        console.error("next-round error:", err.message);
      }
    });

    // ─── GAME OVER / FINAL SCORING ─────────────────────────
    socket.on("game-over", async ({ roomId, playerScores }) => {
      try {
        const room = await Room.findOne({ roomId });
        if (!room) return;

        clearRoomTimer(roomId);
        room.status = "finished";
        await room.save();

        // playerScores: [{ userId, username, totalScore, creativeScore }]
        const sorted = [...playerScores].sort(
          (a, b) => b.totalScore - a.totalScore,
        );
        const winner = sorted[0];

        // Update XP for each player and save match
        const finalScores = [];
        for (const ps of playerScores) {
          const isWinner = ps.userId === winner.userId;
          const result = await updateUserAfterMatch(
            ps.userId,
            isWinner,
            ps.creativeScore || 0,
            room.mode,
            ps.totalScore,
          );
          finalScores.push({
            userId: ps.userId,
            username: ps.username,
            totalScore: ps.totalScore,
            xpEarned: result?.xpEarned || 40,
          });
        }

        // Save match history
        await MatchHistory.create({
          roomId: room.roomId,
          mode: room.mode,
          topic: room.topic,
          players: room.players.map((p) => ({
            userId: p.userId,
            username: p.username,
          })),
          finalScores,
          winner: { userId: winner.userId, username: winner.username },
        });

        io.to(roomId).emit("match-result", {
          winner,
          finalScores,
        });
      } catch (err) {
        console.error("game-over error:", err.message);
      }
    });

    // ─── DISCONNECT ────────────────────────────────────────
    socket.on("disconnect", async () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
      const { roomId, userId, username } = socket.data;
      if (!roomId) return;

      try {
        const room = await Room.findOne({ roomId });
        if (!room) return;

        // Remove from spectators
        room.spectators = room.spectators.filter(
          (s) => s.socketId !== socket.id,
        );

        // Remove from players
        room.players = room.players.filter((p) => p.socketId !== socket.id);

        if (room.players.length === 0 && room.spectators.length === 0) {
          await Room.deleteOne({ roomId });
          clearRoomTimer(roomId);
        } else {
          await room.save();
          io.to(roomId).emit("player-left", {
            username,
            players: room.players,
          });

          // If active game lost a player — end the game
          if (room.status === "active") {
            clearRoomTimer(roomId);
            io.to(roomId).emit("player-disconnected", { username });
          }
        }
      } catch (err) {
        console.error("Disconnect handler error:", err.message);
      }
    });
  });
};
