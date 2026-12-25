
// import "dotenv/config";
// import http from "node:http";
// import app from "./app.js";
// import { connectDB } from "./config/db.js";

// const PORT = process.env.PORT || 5000;

// async function startServer() {
//   try {
//     await connectDB();

//     const server = http.createServer(app);

//     server.listen(PORT, () => {
//       console.log(`Krikbuzz API running on port ${PORT}`);
//     });
//   } catch (error) {
//     console.error("Failed to start API:", error.message);
//     process.exit(1);
//   }
// }

// startServer();






// import "dotenv/config";

// import http from "node:http";

// import app from "./app.js";
// import { connectDB } from "./config/db.js";

// import { createDemoMatch } from "./simulator/matchEngine.js";

// import {
//   startDemoSimulator,
// } from "./simulator/ballSimulator.js";

// const PORT = process.env.PORT || 5000;

// async function startServer() {
//   try {
//     await connectDB();

//     const demoMatch = await createDemoMatch();

//     console.log(
//       `Demo match ready: ${demoMatch.teamA.shortName} vs ${demoMatch.teamB.shortName}`
//     );

//     const server = http.createServer(app);

//     server.listen(PORT, () => {
//       console.log(`Krikbuzz API running on port ${PORT}`);

//       startDemoSimulator();
//     });

//     const shutdown = () => {
//       console.log("Shutting down Krikbuzz API...");

//       server.close(() => {
//         process.exit(0);
//       });
//     };

//     process.on("SIGINT", shutdown);
//     process.on("SIGTERM", shutdown);
//   } catch (error) {
//     console.error("Failed to start API:", error);
//     process.exit(1);
//   }
// }

// startServer();






import "dotenv/config";

import http from "node:http";

import app from "./app.js";

import { connectDB } from "./config/db.js";

import {
  createDemoMatch,
} from "./simulator/matchEngine.js";

import {
  startDemoSimulator,
} from "./simulator/ballSimulator.js";

import {
  attachWebSocketServer,
} from "./websocket/socketServer.js";

import {
  initializePublishedSequence,
} from "./websocket/broadcast.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    const demoMatch = await createDemoMatch();

    // Existing deliveries are already stored in MongoDB.
    // Start live publication from the next sequence.
    initializePublishedSequence(
      demoMatch.matchId,
      demoMatch.nextSeq
    );

    const server = http.createServer(app);

    // Attach WebSocket to the same HTTP server.
    attachWebSocketServer(server);

    server.listen(PORT, () => {
      console.log(`Krikbuzz API running on port ${PORT}`);

      startDemoSimulator();
    });

    const shutdown = () => {
      console.log("Shutting down Krikbuzz API...");

      server.close(() => {
        process.exit(0);
      });
    };

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("Failed to start API:", error);

    process.exit(1);
  }
}

startServer();
