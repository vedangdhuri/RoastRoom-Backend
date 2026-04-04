const Room = require("../models/Room");
const MatchHistory = require("../models/MatchHistory");
const { scoreArgument } = require("../services/aiScoring");
const { updateUserAfterMatch } = require("../services/xpService");
const { clean, isProfane } = require("../utils/profanityFilter");

// Per-room timer references
const roomTimers = {};

// Rate-limit map for spectator reactions { `${socketId}` -> lastReactionTimestamp }
const reactionCooldowns = {};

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

    // ─── SPECTATOR REACTION ─────────────────────────────────
    socket.on(
      "spectator-reaction",
      async ({ roomId, type }) => {
        try {
          if (!type || typeof type !== 'string') return;
          
          // Rate-limit: max 1 reaction per 500ms per socket
          const now = Date.now();
          const key = socket.id;
          if (reactionCooldowns[key] && now - reactionCooldowns[key] < 500) return;
          reactionCooldowns[key] = now;

          // Only persist aggregate counts for the standard types
          const mainTypes = ["fire", "laugh", "skull", "tomato"];
          if (mainTypes.includes(type)) {
            await Room.findOneAndUpdate(
              { roomId },
              { $inc: { [`reactionCounts.${type}`]: 1 } },
            );
          }

          // Broadcast the type (which might be an emoji string) to everyone
          io.to(roomId).emit("reaction-broadcast", {
            type,
            username: socket.data.username || "Spectator",
          });
        } catch (err) {
          console.error("spectator-reaction error:", err.message);
        }
      },
    );

    // ─── SPECTATOR VOTE ─────────────────────────────────────
    socket.on(
      "spectator-vote",
      async ({ roomId, votedForId }) => {
        try {
          const room = await Room.findOne({ roomId });
          if (!room) return;

          const voterId = socket.data.userId;

          // Only spectators can vote
          const isSpectator = room.spectators.some(
            (s) => s.userId?.toString() === voterId,
          );
          if (!isSpectator) {
            socket.emit("error", { message: "Only spectators can vote" });
            return;
          }

          // Prevent duplicate vote for same round
          const currentRound = room.currentRound;
          const alreadyVoted = room.crowdVotes.some(
            (v) =>
              v.voterId?.toString() === voterId &&
              v.round === currentRound,
          );
          if (alreadyVoted) {
            socket.emit("error", { message: "Already voted this round" });
            return;
          }

          room.crowdVotes.push({
            round: currentRound,
            voterId,
            votedForId,
          });
          await room.save();

          // Count votes for this round
          const roundVotes = room.crowdVotes.filter(
            (v) => v.round === currentRound,
          );
          const voteTally = {};
          roundVotes.forEach((v) => {
            const key = v.votedForId.toString();
            voteTally[key] = (voteTally[key] || 0) + 1;
          });

          io.to(roomId).emit("crowd-vote-update", {
            round: currentRound,
            voteTally,
            totalVotes: roundVotes.length,
          });
        } catch (err) {
          console.error("spectator-vote error:", err.message);
        }
      },
    );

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

        // ── Calculate Crowd Winner ────────────────────────
        let crowdWinner = null;
        let peoplesChamp = false;
        if (room.crowdVotes.length > 0) {
          const voteTally = {};
          room.crowdVotes.forEach((v) => {
            const key = v.votedForId.toString();
            voteTally[key] = (voteTally[key] || 0) + 1;
          });
          const crowdWinnerId = Object.entries(voteTally).sort(
            (a, b) => b[1] - a[1],
          )[0]?.[0];
          if (crowdWinnerId) {
            const crowdPlayer = room.players.find(
              (p) => p.userId?.toString() === crowdWinnerId,
            );
            crowdWinner = {
              userId: crowdWinnerId,
              username: crowdPlayer?.username || "Unknown",
            };
            // People's Champ: crowd disagrees with AI
            peoplesChamp = crowdWinnerId !== winner.userId;
          }
        }

        const totalReactions =
          (room.reactionCounts?.fire || 0) +
          (room.reactionCounts?.laugh || 0) +
          (room.reactionCounts?.skull || 0) +
          (room.reactionCounts?.tomato || 0);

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
          crowdWinner,
          totalReactions,
          peoplesChamp,
        });

        io.to(roomId).emit("match-result", {
          winner,
          finalScores,
          crowdWinner,
          peoplesChamp,
          totalReactions,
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
