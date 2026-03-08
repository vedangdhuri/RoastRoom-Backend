<div align="center">
  <img src="logo.png" alt="RoastRoom Logo" width="200" />
  <h1>⚙️ RoastRoom - Server</h1>
  <p><strong>The high-availability engine powering the global roast arena.</strong></p>

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Latest-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-API-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.0-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

</div>

---

## 🧠 Architectural Overview

The **RoastRoom Server** is more than just a relay; it's a sophisticated orchestration layer that manages real-time socket sessions, AI interactions, and persistent player progression.

### 🛡️ Key Pillars

1. **Real-time Synchronization**: Handled via `Socket.io`, ensuring that every argument and roast is delivered with sub-100ms latency.
2. **AI Intelligence**: Integrated with `OpenAI GPT-4o` to provide objective, high-granularity scoring (Logic, Humor, Creativity, Clarity).
3. **Player Lifecycle**: Comprehensive XP and leveling systems that reward consistency and skill.
4. **Safety First**: Automated profanity filtering using `bad-words` to keep the arena competitive but respectful.

---

## 🛠️ System Services

| Service                     | Responsibility                                                                |
| :-------------------------- | :---------------------------------------------------------------------------- |
| **`aiScoring.js`**          | Orchestrates OpenAI calls for multi-dimensional round scoring.                |
| **`xpService.js`**          | Calculates and applies XP gains based on round performance and match results. |
| **`leaderboardService.js`** | Manages global rankings and top-player aggregations.                          |
| **`roomController.js`**     | Handles room lifecycle, turn management, and matchmaking.                     |

---

## 🚀 Setup Guide

### 🔧 Environmental Requirements

Create a `.env` file in the root with:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_signing_key
OPENAI_API_KEY=your_openai_key
FRONTEND_URL=http://localhost:3000
```

### 🔨 Installation

1. **Install Dependencies**: `npm install`
2. **Dev Mode**: `npm run dev` (uses nodemon for hot-reloading)
3. **Production**: `npm start`

---

## 📁 Repository Structure

- `sockets/` - WebSocket event handlers for real-time battle logic.
- `services/` - Pure business logic isolated from controllers.
- `models/` - Mongoose schemas (User, Room, MatchHistory).
- `utils/` - Shared helpers for logging and data formatting.
- `middleware/` - Auth guards and input validation.

---

## 🌟 Match Lifecycle

1. **Initialization**: Players join a lobby and set a topic.
2. **Battling**: Real-time turns with countdown timers.
3. **Scoring**: Every round is scored by the AI Service.
4. **Finalization**: Winner declared, XP distributed, and match saved to `MatchHistory`.

---

<div align="center">
  <sub>Engineered for peak performance by the RoastRoom Team.</sub>
</div>
