// backend/config/db.js
const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error(
      "Missing MONGO_URI environment variable. Please set it in your .env file or environment."
    );
    process.exit(1);
  }

  // Detect obvious placeholder values to provide a clearer error message
  const placeholderPattern = /<.+?>|your-|your\b|<cluster>|<username>|<password>/i;
  if (placeholderPattern.test(uri)) {
    console.error("MONGO_URI appears to contain placeholder values. Replace placeholders in your .env with real values.\nExample local: mongodb://localhost:27017/your-db-name\nExample Atlas: mongodb+srv://username:password@cluster0.mongodb.net/dbname?retryWrites=true&w=majority");
    process.exit(1);
  }

  try {
    // recommended for Mongoose 7+: options are no longer required in most cases
    await mongoose.connect(uri);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    // keep original stack for debugging
    console.error(err);
    process.exit(1);
  }
};

module.exports = connectDB;
