
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    teamA: {
      name: { type: String, required: true },
      shortName: { type: String, required: true },
    },

    teamB: {
      name: { type: String, required: true },
      shortName: { type: String, required: true },
    },

    status: {
      type: String,
      enum: ["live", "completed"],
      default: "live",
    },

    innings: {
      type: Number,
      default: 1,
    },

    score: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      legalBalls: { type: Number, default: 0 },
    },

    nextSeq: {
      type: Number,
      default: 0,
    },

    oversLimit: {
      type: Number,
      default: 20,
    },

    cycle: {
      type: Number,
      default: 1,
    },

    lastBallAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const Match =
  mongoose.models.Match || mongoose.model("Match", matchSchema);

export default Match;
