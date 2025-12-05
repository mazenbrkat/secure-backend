// backend/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const passport = require("passport");
require("./config/passport");


const connectDB = require("./config/db");
const rateLimiter = require("./middleware/rateLimiter");

const app = express();
connectDB();

// middlewares
app.use(helmet());              // basic XSS/security headers
app.use(rateLimiter);           // DoS protection
app.use(morgan("dev"));         // logging
app.use(express.json());        // parse JSON
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);
app.use(passport.initialize());

// routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/orders", require("./routes/orders"));
// basic test route
app.get("/", (req, res) => {
  res.send("Secure API is running");
});

// start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
