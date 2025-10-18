import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 20,
      match: /^[a-zA-Z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    stats: {
      gamesPlayed: {
        type: Number,
        default: 0,
      },
      wins: {
        type: Number,
        default: 0,
      },
      losses: {
        type: Number,
        default: 0,
      },
      draws: {
        type: Number,
        default: 0,
      },
      winRate: {
        type: Number,
        default: 0,
      },
      points: {
        type: Number,
        default: 0,
      },
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for leaderboard queries and unique constraints
userSchema.index({ "stats.points": -1 });
userSchema.index({ "stats.wins": -1 });
userSchema.index({ username: 1 }, { unique: true });
userSchema.index({ email: 1 }, { unique: true });

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Update stats method
userSchema.methods.updateStats = function (result) {
  this.stats.gamesPlayed += 1;

  switch (result) {
    case "win":
      this.stats.wins += 1;
      this.stats.points += 3;
      break;
    case "loss":
      this.stats.losses += 1;
      break;
    case "draw":
      this.stats.draws += 1;
      this.stats.points += 1;
      break;
  }

  // Calculate win rate
  this.stats.winRate =
    this.stats.gamesPlayed > 0
      ? ((this.stats.wins / this.stats.gamesPlayed) * 100).toFixed(2)
      : 0;

  this.lastActive = new Date();
  return this.save();
};

// Get user profile (without sensitive data)
userSchema.methods.getProfile = function () {
  return {
    id: this._id,
    username: this.username,
    isGuest: this.isGuest,
    stats: this.stats,
    lastActive: this.lastActive,
    isOnline: this.isOnline,
    createdAt: this.createdAt,
  };
};

// Static method to create guest user
userSchema.statics.createGuest = async function (username) {
  const guestUser = new this({
    username: `guest_${username}_${Date.now()}`,
    email: `guest_${Date.now()}@temp.com`,
    password: "temp_password_" + Math.random().toString(36),
    isGuest: true,
  });

  return guestUser.save();
};

// Static method for leaderboard
userSchema.statics.getLeaderboard = async function (
  limit = 10,
  sortBy = "points"
) {
  const sortField = `stats.${sortBy}`;
  return this.find({ isGuest: false })
    .sort({ [sortField]: -1 })
    .limit(limit)
    .select("username stats createdAt")
    .lean();
};

export default mongoose.model("User", userSchema);
