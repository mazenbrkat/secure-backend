// backend/models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
    },
    // for Google SSO users (no password)
    googleId: {
      type: String,
    },
    // encrypted data at rest
    encryptedPhone: {
      type: String,
    },
    encryptedAddress: {
      type: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
