import express from "express";
import User from "../models/User.js";
import { generateUserToken, generateGuestToken } from "../utils/jwt.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Register new user
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({
        error: "Username, email, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters long",
      });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({
        error: "Username can only contain letters, numbers, and underscores",
      });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({
        error: "Username must be between 3 and 20 characters",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      const field = existingUser.email === email ? "email" : "username";
      return res.status(409).json({
        error: `User with this ${field} already exists`,
      });
    }

    // Create new user
    const user = new User({
      username,
      email,
      password,
      isGuest: false,
    });

    await user.save();

    // Generate token
    const token = generateUserToken(user);

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: user.getProfile(),
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Registration failed" });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        error: "Username and password are required",
      });
    }

    // Find user by username or email
    const user = await User.findOne({
      $or: [{ username }, { email: username }],
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check password
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Update last active and online status
    user.lastActive = new Date();
    user.isOnline = true;
    await user.save();

    // Generate token
    const token = generateUserToken(user);

    res.json({
      message: "Login successful",
      token,
      user: user.getProfile(),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// Guest login
router.post("/guest", async (req, res) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({
        error: "Username is required for guest play",
      });
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({
        error: "Username can only contain letters, numbers, and underscores",
      });
    }

    if (username.length < 3 || username.length > 15) {
      return res.status(400).json({
        error: "Username must be between 3 and 15 characters for guests",
      });
    }

    // Generate guest token
    const token = generateGuestToken(username);

    res.json({
      message: "Guest session created",
      token,
      user: {
        id: `guest_${username}`,
        username,
        isGuest: true,
        type: "guest",
        stats: {
          gamesPlayed: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          winRate: 0,
          points: 0,
        },
      },
    });
  } catch (error) {
    console.error("Guest login error:", error);
    res.status(500).json({ error: "Guest login failed" });
  }
});

// Get current user profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    if (req.user.isGuest) {
      return res.json({
        user: req.user,
      });
    }

    // For registered users, get fresh data from database
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user: user.getProfile(),
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    res.status(500).json({ error: "Failed to fetch profile" });
  }
});

// Logout (mainly for registered users to update online status)
router.post("/logout", authenticateToken, async (req, res) => {
  try {
    if (!req.user.isGuest) {
      const user = await User.findById(req.user.id);
      if (user) {
        user.isOnline = false;
        user.lastActive = new Date();
        await user.save();
      }
    }

    res.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Logout failed" });
  }
});

// Validate token endpoint
router.get("/validate", authenticateToken, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

export default router;
