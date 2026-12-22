
import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      index: true,
    },

    seq: {
      type: Number,
      required: true,
    },

    cycle: {
      type: Number,
      required: true,
      default: 1,
    },

    innings: {
      type: Number,
      required: true,
      default: 1,
    },

    over: {
      type: Number,
      required: true,
    },

    ballInOver: {
      type: Number,
      required: true,
    },

    batterRuns: {
      type: Number,
      default: 0,
    },

    extrasRuns: {
      type: Number,
      default: 0,
    },

    extrasType: {
      type: String,
      enum: ["wide", "no-ball", "bye", "leg-bye", null],
      default: null,
    },

    totalRuns: {
      type: Number,
      required: true,
    },

    isWicket: {
      type: Boolean,
      default: false,
    },

    wicketType: {
      type: String,
      default: null,
    },

    isLegal: {
      type: Boolean,
      required: true,
    },

    commentary: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// A sequence number can appear only once in a match.
ballSchema.index(
  { matchId: 1, seq: 1 },
  { unique: true }
);

// Efficient retrieval of deliveries in sequence order.
// ballSchema.index({ matchId: 1, seq: 1 }); //say remove

const Ball =
  mongoose.models.Ball || mongoose.model("Ball", ballSchema);

export default Ball;
