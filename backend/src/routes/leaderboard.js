import express from "express";
import User from "../models/User.js";
import { optionalAuth } from "../middleware/auth.js";

const router = express.Router();

// Get leaderboard
router.get("/", optionalAuth, async (req, res) => {
  try {
    const { limit = 10, sortBy = "points", page = 1 } = req.query;

    const limitNum = Math.min(parseInt(limit), 50); // Max 50 entries
    const pageNum = Math.max(parseInt(page), 1);
    const skip = (pageNum - 1) * limitNum;

    // Validate sort field
    const validSortFields = ["points", "wins", "winRate", "gamesPlayed"];
    const sortField = validSortFields.includes(sortBy) ? sortBy : "points";

    // Get leaderboard data
    const leaderboard = await User.find({
      isGuest: false,
      "stats.gamesPlayed": { $gt: 0 }, // Only users who have played games
    })
      .sort({ [`stats.${sortField}`]: -1 })
      .skip(skip)
      .limit(limitNum)
      .select("username stats createdAt")
      .lean();

    // Add rank to each entry
    const rankedLeaderboard = leaderboard.map((user, index) => ({
      rank: skip + index + 1,
      username: user.username,
      stats: user.stats,
      memberSince: user.createdAt,
    }));

    // Get total count for pagination
    const totalUsers = await User.countDocuments({
      isGuest: false,
      "stats.gamesPlayed": { $gt: 0 },
    });

    // If user is authenticated, get their rank
    let userRank = null;
    if (req.user && !req.user.isGuest) {
      const userRankData = await User.aggregate([
        { $match: { isGuest: false, "stats.gamesPlayed": { $gt: 0 } } },
        { $sort: { [`stats.${sortField}`]: -1 } },
        { $group: { _id: null, users: { $push: "$_id" } } },
        { $unwind: { path: "$users", includeArrayIndex: "rank" } },
        { $match: { users: req.user.id } },
        { $project: { rank: { $add: ["$rank", 1] } } },
      ]);

      if (userRankData.length > 0) {
        userRank = userRankData[0].rank;
      }
    }

    res.json({
      leaderboard: rankedLeaderboard,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalUsers / limitNum),
        totalUsers,
        hasNext: skip + limitNum < totalUsers,
        hasPrev: pageNum > 1,
      },
      sortBy: sortField,
      userRank,
    });
  } catch (error) {
    console.error("Leaderboard fetch error:", error);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

// Get user stats and rank
router.get("/user/:username", optionalAuth, async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({
      username,
      isGuest: false,
    }).select("username stats createdAt");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get user's rank for different categories
    const ranks = {};
    const sortFields = ["points", "wins", "winRate", "gamesPlayed"];

    for (const field of sortFields) {
      const rankData = await User.aggregate([
        { $match: { isGuest: false, "stats.gamesPlayed": { $gt: 0 } } },
        { $sort: { [`stats.${field}`]: -1 } },
        { $group: { _id: null, users: { $push: "$_id" } } },
        { $unwind: { path: "$users", includeArrayIndex: "rank" } },
        { $match: { users: user._id } },
        { $project: { rank: { $add: ["$rank", 1] } } },
      ]);

      ranks[field] = rankData.length > 0 ? rankData[0].rank : null;
    }

    res.json({
      user: {
        username: user.username,
        stats: user.stats,
        memberSince: user.createdAt,
        ranks,
      },
    });
  } catch (error) {
    console.error("User stats fetch error:", error);
    res.status(500).json({ error: "Failed to fetch user stats" });
  }
});

// Get top players summary
router.get("/top", async (req, res) => {
  try {
    const topByPoints = await User.findOne({
      isGuest: false,
      "stats.gamesPlayed": { $gt: 0 },
    })
      .sort({ "stats.points": -1 })
      .select("username stats")
      .lean();

    const topByWins = await User.findOne({
      isGuest: false,
      "stats.gamesPlayed": { $gt: 0 },
    })
      .sort({ "stats.wins": -1 })
      .select("username stats")
      .lean();

    const topByWinRate = await User.findOne({
      isGuest: false,
      "stats.gamesPlayed": { $gte: 5 }, // At least 5 games for win rate
    })
      .sort({ "stats.winRate": -1 })
      .select("username stats")
      .lean();

    // Get some general stats
    const totalUsers = await User.countDocuments({ isGuest: false });
    const activeUsers = await User.countDocuments({
      isGuest: false,
      "stats.gamesPlayed": { $gt: 0 },
    });

    const totalGames = await User.aggregate([
      { $match: { isGuest: false } },
      { $group: { _id: null, total: { $sum: "$stats.gamesPlayed" } } },
    ]);

    res.json({
      topPlayers: {
        byPoints: topByPoints,
        byWins: topByWins,
        byWinRate: topByWinRate,
      },
      stats: {
        totalUsers,
        activeUsers,
        totalGames:
          totalGames.length > 0 ? Math.floor(totalGames[0].total / 2) : 0, // Divide by 2 since each game involves 2 players
      },
    });
  } catch (error) {
    console.error("Top players fetch error:", error);
    res.status(500).json({ error: "Failed to fetch top players" });
  }
});

export default router;
