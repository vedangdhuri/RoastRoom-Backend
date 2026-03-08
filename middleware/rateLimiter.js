const rateLimit = require("express-rate-limit");

// General limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { message: "Too many requests, please try again later." },
});

// Auth routes limiter (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    message: "Too many authentication attempts, please try again later.",
  },
});

// AI scoring limiter (prevent API abuse)
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { message: "AI scoring rate limit exceeded, please wait." },
});

module.exports = { generalLimiter, authLimiter, aiLimiter };
