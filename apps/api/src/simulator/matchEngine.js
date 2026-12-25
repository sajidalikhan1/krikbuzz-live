
import mongoose from "mongoose";
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";
import {
  calculateDelivery,
} from "../services/scoreService.js";

import { publishBall } from "../websocket/broadcast.js";


export async function createDemoMatch() {
  let match = await Match.findOne({ matchId: "demo" });

  if (match) {
    return match;
  }

  try {
    match = await Match.create({
      matchId: "demo",

      teamA: {
        name: "India",
        shortName: "IND",
      },

      teamB: {
        name: "Australia",
        shortName: "AUS",
      },

      status: "live",
      innings: 1,

      score: {
        runs: 0,
        wickets: 0,
        legalBalls: 0,
      },

      nextSeq: 0,
      oversLimit: 20,
      cycle: 1,
    });

    return match;
  } catch (error) {
    // Another server may have created the demo match.
    if (error.code === 11000) {
      return Match.findOne({ matchId: "demo" });
    }

    throw error;
  }
}

// export async function recordDelivery(matchId, deliveryInput) {
//   const calculated = calculateDelivery(deliveryInput);

//   const session = await mongoose.startSession();

//   let savedBall;

//   try {
//     await session.withTransaction(async () => {
//       const match = await Match.findOne({ matchId }).session(session);

//       if (!match) {
//         throw new Error("Match not found");
//       }

//       if (match.status !== "live") {
//         throw new Error("Match is not live");
//       }

//       // If this demo cycle has completed, start a new one.
//       const cycleComplete =
//         match.score.legalBalls >= match.oversLimit * 6 ||
//         match.score.wickets >= 10;

//       if (cycleComplete) {
//         match.cycle += 1;
//         match.innings = 1;
//         match.score = {
//           runs: 0,
//           wickets: 0,
//           legalBalls: 0,
//         };
//       }

//       const seq = match.nextSeq + 1;

//       const over = Math.floor(match.score.legalBalls / 6) + 1;
//       const ballInOver = (match.score.legalBalls % 6) + 1;

//       const ballData = {
//         matchId,
//         seq,
//         cycle: match.cycle,
//         innings: match.innings,
//         over,
//         ballInOver,
//         ...calculated,
//         commentary: deliveryInput.commentary,
//       };

//       // Optimistic sequence check prevents concurrent
//       // writers from using the same sequence number.
//       const updatedMatch = await Match.findOneAndUpdate(
//         {
//           _id: match._id,
//           nextSeq: match.nextSeq,
//         },
//         {
//           $inc: {
//             nextSeq: 1,
//             "score.runs": calculated.totalRuns,
//             "score.wickets": calculated.isWicket ? 1 : 0,
//             "score.legalBalls": calculated.isLegal ? 1 : 0,
//           },
//           $set: {
//             lastBallAt: new Date(),
//           },
//         },
//         {
//           new: true,
//           session,
//         }
//       );

//       if (!updatedMatch) {
//         throw new Error("Match sequence changed. Retry delivery.");
//       }

//       const [createdBall] = await Ball.create(
//         [ballData],
//         { session }
//       );

//       savedBall = createdBall;
//     });

//     return savedBall;
//   } finally {
//     await session.endSession();
//   }
// }


export async function recordDelivery(matchId, deliveryInput) {
  const calculated = calculateDelivery(deliveryInput);

  const session = await mongoose.startSession();

  let savedBall;

  try {
    await session.withTransaction(async () => {
      let match = await Match.findOne({ matchId }).session(session);

      if (!match) {
        throw new Error("Match not found");
      }

      if (match.status !== "live") {
        throw new Error("Match is not live");
      }

      const cycleComplete =
        match.score.legalBalls >= match.oversLimit * 6 ||
        match.score.wickets >= 10;

      if (cycleComplete) {
        await Match.updateOne(
          { _id: match._id },
          {
            $inc: { cycle: 1 },
            $set: {
              innings: 1,
              score: {
                runs: 0,
                wickets: 0,
                legalBalls: 0,
              },
            },
          },
          { session }
        );

        match = await Match.findById(match._id).session(session);
      }

      const seq = match.nextSeq + 1;

      const over = Math.floor(match.score.legalBalls / 6) + 1;
      const ballInOver = (match.score.legalBalls % 6) + 1;

      const ballData = {
        matchId,
        seq,
        cycle: match.cycle,
        innings: match.innings,
        over,
        ballInOver,
        ...calculated,
        commentary: deliveryInput.commentary,
      };

      const updatedMatch = await Match.findOneAndUpdate(
        {
          _id: match._id,
          nextSeq: match.nextSeq,
        },
        {
          $inc: {
            nextSeq: 1,
            "score.runs": calculated.totalRuns,
            "score.wickets": calculated.isWicket ? 1 : 0,
            "score.legalBalls": calculated.isLegal ? 1 : 0,
          },
          $set: {
            lastBallAt: new Date(),
          },
        },
        // below replaced two lines
        // {
        //   new: true,
        //   session,
        // }
        {
            returnDocument: "after",
            session,
        }
      );

      if (!updatedMatch) {
        throw new Error("Match sequence changed. Retry delivery.");
      }

      const [createdBall] = await Ball.create(
        [ballData],
        { session }
      );

      savedBall = createdBall;
    });

    // return savedBall;

    // above line replaced 
    const ballData = savedBall.toObject
        ? savedBall.toObject()
        : savedBall;

    publishBall(ballData);

    return savedBall;


  } finally {
    await session.endSession();
  }
}
