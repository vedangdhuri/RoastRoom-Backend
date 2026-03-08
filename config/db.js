const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      family: 4,
    });
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error("\nCRITICAL: SSL/TLS Connection Failed (Alert 80).");
    console.error(
      "This usually means your current IP address is not whitelisted in MongoDB Atlas.",
    );
    console.error("1. Go to MongoDB Atlas -> Network Access");
    console.error(
      "2. Add your current IP address or allow access from anywhere (0.0.0.0/0) for testing.",
    );
    process.exit(1);
  }
};

module.exports = connectDB;
