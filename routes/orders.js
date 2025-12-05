const router = require("express").Router();
const Order = require("../models/Order");
const requireAuth = require("../middleware/auth");

// POST /api/orders - Create a new order
router.post("/", requireAuth, async (req, res) => {
  try {
    const { items, total } = req.body;

    // Validate input
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Items array is required and must not be empty" });
    }

    if (typeof total !== "number" || total <= 0) {
      return res.status(400).json({ message: "Total must be a positive number" });
    }

    // Create order
    const order = new Order({
      userId: req.user.id, // from auth middleware
      items,
      total,
      status: "pending",
    });

    await order.save();
    res.status(201).json({ message: "Order created successfully", order });
  } catch (err) {
    console.error("Checkout error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/orders - Get user's orders
router.get("/", requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
