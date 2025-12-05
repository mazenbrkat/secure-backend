const router = require("express").Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const passport = require("passport");
const User = require("../models/User");
const { encrypt, decrypt } = require("../utils/crypto");

/* -------------------- CONFIG -------------------- */
router.get("/config", (req, res) => {
  const googleEnabled =
    !!process.env.GOOGLE_CLIENT_ID &&
    !!process.env.GOOGLE_CLIENT_SECRET &&
    !!process.env.GOOGLE_CALLBACK_URL;

  res.json({ google: googleEnabled });
});

/* -------------------- REGISTER -------------------- */
function validateEmail(email) {
  return typeof email === "string" && email.includes("@") && email.length < 100;
}

router.post("/register", async (req, res) => {
  try {
    const { email, password, phone, address } = req.body;

    if (!validateEmail(email) || typeof password !== "string")
      return res.status(400).json({ message: "Invalid input" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(409).json({ message: "User already exists" });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      passwordHash,
      encryptedPhone: phone ? encrypt(phone) : undefined,
      encryptedAddress: address ? encrypt(address) : undefined,
    });

    res.status(201).json({ message: "Registered", id: user._id });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* -------------------- LOGIN -------------------- */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!validateEmail(email) || typeof password !== "string")
      return res.status(400).json({ message: "Invalid input" });

    const user = await User.findOne({ email });
    if (!user || !user.passwordHash)
      return res.status(401).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* -------------------- ME -------------------- */
router.get("/me", require("../middleware/auth"), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({
      id: user._id,
      email: user.email,
      phone: user.encryptedPhone ? decrypt(user.encryptedPhone) : null,
      address: user.encryptedAddress ? decrypt(user.encryptedAddress) : null,
    });
  } catch (err) {
    console.error("Me error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* -------------------- GOOGLE AUTH -------------------- */
router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id, email: req.user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.redirect(`${process.env.CLIENT_URL}/google-success?token=${token}`);
  }
);

module.exports = router;

