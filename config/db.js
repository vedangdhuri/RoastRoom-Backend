const mongoose = require("mongoose");
const dns = require("dns");
require("dotenv").config();
// Force IPv4 first to avoid the common Node.js 18+ DNS resolution issues
dns.setDefaultResultOrder("ipv4first");
// Explicitly set Google DNS to fix querySrv ECONNREFUSED issues on some networks natively in Node.js
dns.setServers(['8.8.8.8', '8.8.4.4']);

const connectDB = async () => {
  mongoose
    .connect(process.env.MONGODB_URI || process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("Connection Error:", err));
};

module.exports = connectDB;
