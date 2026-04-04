const express = require("express");
const router = express.Router();
const {
  createRoom,
  getRooms,
  getRoomById,
  createRoomValidation,
} = require("../controllers/roomController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { suggestTopic } = require("../controllers/topicController");

router.post("/", protect, createRoomValidation, validate, createRoom);
router.get("/suggest-topic", protect, suggestTopic);
router.get("/", protect, getRooms);
router.get("/:roomId", protect, getRoomById);

module.exports = router;
