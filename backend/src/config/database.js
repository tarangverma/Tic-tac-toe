import mongoose from "mongoose";
import { createClient } from "redis";

// MongoDB connection
export const connectMongoDB = async () => {
  try {
    const mongoUri =
      process.env.MONGODB_URI;

    await mongoose.connect(mongoUri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log("✅ MongoDB connected successfully");

    // Handle connection events
    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log("⚠️ MongoDB disconnected");
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      await mongoose.connection.close();
      console.log("MongoDB connection closed through app termination");
      process.exit(0);
    });
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error);
    console.log(
      "⚠️ Running without MongoDB - user accounts and stats will not persist"
    );
    // Don't exit process, allow app to run without MongoDB
  }
};

// Redis connection
let redisClient = null;

export const connectRedis = async () => {
  try {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

    redisClient = createClient({
      url: redisUrl,
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 50, 1000),
      },
    });

    redisClient.on("error", (err) => {
      console.error("❌ Redis Client Error:", err);
    });

    redisClient.on("connect", () => {
      console.log("✅ Redis connected successfully");
    });

    redisClient.on("reconnecting", () => {
      console.log("🔄 Redis reconnecting...");
    });

    redisClient.on("ready", () => {
      console.log("✅ Redis ready for operations");
    });

    await redisClient.connect();

    // Test the connection
    await redisClient.ping();

    // Graceful shutdown
    process.on("SIGINT", async () => {
      await redisClient.quit();
      console.log("Redis connection closed through app termination");
    });

    return redisClient;
  } catch (error) {
    console.error("❌ Redis connection failed:", error);
    // Don't exit process for Redis failure, allow app to run without caching
    console.log("⚠️ Running without Redis caching");
    return null;
  }
};

export const getRedisClient = () => redisClient;

// Database health check
export const checkDatabaseHealth = async () => {
  const health = {
    mongodb: false,
    redis: false,
  };

  try {
    // Check MongoDB
    if (mongoose.connection.readyState === 1) {
      health.mongodb = true;
    }

    // Check Redis
    if (redisClient && redisClient.isReady) {
      await redisClient.ping();
      health.redis = true;
    }
  } catch (error) {
    console.error("Database health check failed:", error);
  }

  return health;
};
