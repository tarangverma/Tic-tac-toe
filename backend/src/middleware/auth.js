import { verifyToken } from "../utils/jwt.js";
import User from "../models/User.js";

// Middleware to verify JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: "Access token required" });
    }

    const decoded = verifyToken(token);

    if (decoded.isGuest) {
      // For guest users, we just need the token data
      req.user = {
        id: `guest_${decoded.username}`,
        username: decoded.username,
        isGuest: true,
        type: "guest",
      };
    } else {
      // For registered users, fetch from database
      const user = await User.findById(decoded.userId);
      if (!user) {
        return res.status(401).json({ error: "User not found" });
      }

      req.user = {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        isGuest: false,
        type: "user",
        stats: user.stats,
      };
    }

    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

// Optional authentication (for endpoints that work with both authenticated and anonymous users)
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(" ")[1];

    if (token) {
      const decoded = verifyToken(token);

      if (decoded.isGuest) {
        req.user = {
          id: `guest_${decoded.username}`,
          username: decoded.username,
          isGuest: true,
          type: "guest",
        };
      } else {
        const user = await User.findById(decoded.userId);
        if (user) {
          req.user = {
            id: user._id.toString(),
            username: user.username,
            email: user.email,
            isGuest: false,
            type: "user",
            stats: user.stats,
          };
        }
      }
    }

    next();
  } catch (error) {
    // If token is invalid, just continue without user
    next();
  }
};

// Socket.io authentication middleware
export const authenticateSocket = async (socket, next) => {
  try {
    const token =
      socket.handshake.auth.token ||
      socket.handshake.headers.authorization?.split(" ")[1];

    if (!token) {
      return next(new Error("Authentication token required"));
    }

    const decoded = verifyToken(token);

    if (decoded.isGuest) {
      socket.user = {
        id: `guest_${decoded.username}`,
        username: decoded.username,
        isGuest: true,
        type: "guest",
      };
    } else {
      const user = await User.findById(decoded.userId);
      if (!user) {
        return next(new Error("User not found"));
      }

      socket.user = {
        id: user._id.toString(),
        username: user.username,
        email: user.email,
        isGuest: false,
        type: "user",
        stats: user.stats,
      };
    }

    next();
  } catch (error) {
    console.error("Socket authentication error:", error);
    next(new Error("Invalid or expired token"));
  }
};
