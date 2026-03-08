const Room = require("../models/Room");
const { body } = require("express-validator");
const { v4: uuidv4 } = require("uuid");
const Filter = require("bad-words");
const filter = new Filter();

const createRoomValidation = [
  body("name")
    .trim()
    .notEmpty()
    .isLength({ max: 60 })
    .withMessage("Room name required (max 60 chars)"),
  body("mode")
    .isIn(["debate", "roast"])
    .withMessage("Mode must be debate or roast"),
  body("topic")
    .trim()
    .notEmpty()
    .isLength({ max: 200 })
    .withMessage("Topic required (max 200 chars)"),
];

// @desc   Create a room
// @route  POST /api/rooms
const createRoom = async (req, res) => {
  try {
    let { name, mode, topic, isPrivate, password } = req.body;

    // Sanitize
    if (filter.isProfane(name) || filter.isProfane(topic)) {
      return res
        .status(400)
        .json({ message: "Inappropriate content in room name or topic" });
    }

    const room = await Room.create({
      roomId: uuidv4(),
      name,
      mode,
      topic,
      isPrivate: isPrivate || false,
      password: password || "",
      createdBy: req.user._id,
      players: [
        {
          userId: req.user._id,
          username: req.user.username,
          socketId: "",
          ready: false,
        },
      ],
    });

    res.status(201).json(room);
  } catch (error) {
    console.error("Create room error:", error);
    res.status(500).json({ message: "Server error creating room" });
  }
};

// @desc   Get all public rooms (waiting)
// @route  GET /api/rooms
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isPrivate: false, status: "waiting" })
      .sort({ createdAt: -1 })
      .limit(30)
      .select("-password");
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching rooms" });
  }
};

// @desc   Get room by ID
// @route  GET /api/rooms/:roomId
const getRoomById = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId }).select(
      "-password",
    );
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createRoom, getRooms, getRoomById, createRoomValidation };
