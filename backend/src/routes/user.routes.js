// backend/src/routes/user.routes.js
const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const authMiddleware = require("../middleware/auth.middleware");
const User = require("../models/User");
const {
  normalizeEmail,
  trimString,
  isValidEmail,
  isStrongPassword,
} = require("../utils/validators");

// Get profile
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update profile
router.put("/me", authMiddleware, async (req, res) => {
  try {
    const updates = {};

    if (req.body.name !== undefined) {
      const name = trimString(req.body.name);
      if (!name || name.length < 2) {
        return res.status(400).json({ message: "Name must be at least 2 characters" });
      }
      updates.name = name;
    }

    if (req.body.email !== undefined) {
      const email = normalizeEmail(req.body.email);
      if (!isValidEmail(email)) {
        return res.status(400).json({ message: "Email is invalid" });
      }
      updates.email = email;
    }

    if (req.body.password !== undefined) {
      const password = String(req.body.password || "");
      if (!isStrongPassword(password)) {
        return res.status(400).json({
          message: "Password must be at least 8 characters and include a letter and a number",
        });
      }
      updates.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid updates provided" });
    }

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.json(user);
  } catch (err) {
    console.error("Update profile error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
