# ⚙️ RoastRoom - Backend

Welcome to the **RoastRoom Backend**! This is the core engine for RoastRoom, handles real-time debates, user management, AI-powered roast assistance, and more.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **MongoDB**: A running instance (local or Cloud)
- **OpenAI API Key**: For AI-powered roasting features

### Installation

1.  **Clone the repository**:

    ```bash
    git clone https://github.com/your-username/RoastRoom.git
    cd RoastRoom/server
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    ```

3.  **Configure environment variables**:
    Create a `.env` file based on `.env.example`:

    ```bash
    cp .env.example .env
    ```

    Fill in your `MONGODB_URI`, `JWT_SECRET`, and `OPENAI_API_KEY`.

4.  **Run the application**:
    - **Production**: `npm start`
    - **Development**: `npm run dev` (uses nodemon)

---

## 🛠️ Tech Stack

- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Real-time**: [Socket.io](https://socket.io/)
- **Authentication**: [JWT](https://jwt.io/) & [Bcryptjs](https://github.com/dcodeIO/bcrypt.js)
- **AI Integration**: [OpenAI SDK](https://github.com/openai/openai-node)
- **Automation**: [Node-cron](https://github.com/node-cron/node-cron)
- **Validation**: [Express Validator](https://express-validator.github.io/docs/)
- **Security**: [Express Rate Limit](https://github.com/n67/express-rate-limit), [CORS](https://github.com/expressjs/cors)

---

## 📁 Project Structure

- `config/`: Database and environment configurations.
- `controllers/`: Logic for handling API requests.
- `models/`: Mongoose schemas for data structure.
- `routes/`: Express route definitions.
- `middleware/`: Authentication and error handling logic.
- `services/`: Business logic and external integrations (e.g., OpenAI).
- `sockets/`: Real-time communication handlers.
- `utils/`: Helper functions and utilities.

---

## ✨ Features

- 🔐 **Secure Authentication**: JWT-based login and registration system.
- 🗣️ **Real-time Arenas**: Live socket-based communication for debates and roasts.
- 🤖 **AI Assistance**: OpenAI-powered roast suggestions and analysis.
- 🧹 **Content Moderation**: Automated bad words filtering.
- ⏱️ **Cron Jobs**: Scheduled tasks for system maintenance and updates.
- 🛡️ **Rate Limiting**: Protection against brute-force and DDoS attacks.

---

Built with precision for the ultimate roast experience.
