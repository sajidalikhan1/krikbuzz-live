
import { Router } from "express";

import {
  getMatches,
  getMatchBalls,
  simulateDelivery,
} from "../controllers/matchController.js";

import {
  authenticate,
  requireAdmin,
} from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getMatches);

router.get("/:id/balls", getMatchBalls);

router.post(
  "/:id/simulate",
  authenticate,
  requireAdmin,
  simulateDelivery
);

export default router;
