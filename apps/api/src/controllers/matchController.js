
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import { generateDelivery } from "../simulator/ballSimulator.js";
import { recordDelivery } from "../simulator/matchEngine.js";

export async function getMatches(req, res, next) {
  try {
    const matches = await Match.find()
      .sort({ updatedAt: -1 })
      .lean();

    return res.status(200).json(matches);
  } catch (error) {
    next(error);
  }
}

export async function getMatchBalls(req, res, next) {
  try {
    const { id } = req.params;
    const since = Number(req.query.since ?? 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        message: "since must be a non-negative integer",
      });
    }

    const match = await Match.findOne({ matchId: id }).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const balls = await Ball.find({
      matchId: id,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .limit(1000)
      .lean();

    return res.status(200).json({ balls });
  } catch (error) {
    next(error);
  }
}

export async function simulateDelivery(req, res, next) {
  try {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const delivery = generateDelivery();

    const ball = await recordDelivery(id, delivery);

    return res.status(201).json({
      message: "Delivery simulated successfully",
      ball,
    });
  } catch (error) {
    next(error);
  }
}
