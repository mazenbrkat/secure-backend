// backend/middleware/rateLimiter.js
const rateLimit = require("express-rate-limit");

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,             // max 30 requests/min per IP
  message: "Too many requests, please try again later.",
});

module.exports = limiter;
