
import { WebSocketServer } from "ws";

import Match from "../models/Match.js";
import Ball from "../models/Ball.js";

import {
  registerClient,
  unregisterClient,
  sendBall,
  sendEvent,
  getBufferedBalls,
  finishReplay,
} from "./broadcast.js";

const REPLAY_BATCH_SIZE = 500;

function isValidMatchId(matchId) {
  return /^[a-zA-Z0-9_-]{1,80}$/.test(matchId);
}

function isValidSequence(value) {
  return (
    Number.isSafeInteger(value) &&
    value >= 0
  );
}

async function replayMissedBalls(matchId, since, highWatermark, ws) {
  let cursor = since;

  while (cursor < highWatermark) {
    if (ws.readyState !== 1) {
      return;
    }

    const balls = await Ball.find({
      matchId,
      seq: {
        $gt: cursor,
        $lte: highWatermark,
      },
    })
      .sort({ seq: 1 })
      .limit(REPLAY_BATCH_SIZE)
      .lean();

    if (balls.length === 0) {
      throw new Error(
        `Replay gap detected after sequence ${cursor}`
      );
    }

    for (const ball of balls) {
      if (ws.readyState !== 1) {
        return;
      }

      sendBall(ws, ball);
      cursor = ball.seq;
    }
  }
}

// async function handleConnection(ws, request) { //changed these to below line
async function handleConnection(ws, request, onRegistered) {

  const url = new URL(
    request.url,
    "http://localhost"
  );

  const matchId = url.searchParams.get("matchId");

  const sinceValue = url.searchParams.get("since") ?? "0";

  const since = Number(sinceValue);

  if (
    !matchId ||
    !isValidMatchId(matchId) ||
    !/^\d+$/.test(sinceValue) ||
    !isValidSequence(since)
  ) {
    sendEvent(ws, {
      type: "error",
      message: "Invalid matchId or sequence number",
    });

    ws.close(1008, "Invalid connection parameters");
    return;
  }

  // Register BEFORE reading the database watermark.
  // Any new ball published during replay is buffered.
  const client = registerClient(matchId, ws);

  onRegistered(matchId, client); //added

  try {
    const match = await Match.findOne({
      matchId,
    }).lean();

    if (!match) {
      sendEvent(ws, {
        type: "error",
        message: "Match not found",
      });

      ws.close(1008, "Match not found");
      return;
    }

    const highWatermark = match.nextSeq;

    if (since > highWatermark) {
      sendEvent(ws, {
        type: "error",
        message: "Sequence number is ahead of the match",
      });

      ws.close(1008, "Invalid replay cursor");
      return;
    }

    // Send every committed ball that existed at the
    // moment we read the high watermark.
    await replayMissedBalls(
      matchId,
      since,
      highWatermark,
      ws
    );

    if (ws.readyState !== 1) {
      return;
    }

    // New balls may have arrived while replay was running.
    // Send them after historical deliveries.
    const bufferedBalls = getBufferedBalls(client);

    for (const ball of bufferedBalls) {
      if (ws.readyState !== 1) {
        return;
      }

      if (ball.seq > highWatermark) {
        sendBall(ws, ball);
      }
    }

    // No await between flushing and switching to live mode.
    // New publications will now go directly to this client.
    finishReplay(client);

    sendEvent(ws, {
      type: "replay_complete",
      matchId,
      lastSeq: highWatermark,
    });
  } catch (error) {
    console.error("WebSocket replay failed:", error);

    sendEvent(ws, {
      type: "error",
      message: "Unable to replay match deliveries",
    });

    ws.close(1011, "Replay failed");
  }
}

export function attachWebSocketServer(server) {
  const wss = new WebSocketServer({
    noServer: true,
    maxPayload: 64 * 1024,
  });

  server.on("upgrade", (request, socket, head) => {
    let url;

    try {
      url = new URL(
        request.url,
        "http://localhost"
      );
    } catch {
      socket.destroy();
      return;
    }

    if (url.pathname !== "/ws") {
      socket.destroy();
      return;
    }

    wss.handleUpgrade(
      request,
      socket,
      head,
      (ws) => {
        wss.emit("connection", ws, request);
      }
    );
  });

//   wss.on("connection", (ws, request) => {
//     let clientMatchId = null;
//     let clientState = null;

//     const url = new URL(
//       request.url,
//       "http://localhost"
//     );

//     clientMatchId = url.searchParams.get("matchId");

//     clientState = null;

//     // Registration occurs in handleConnection.
//     // The connection is removed on close below.
//     handleConnection(ws, request);

//     ws.on("close", () => {
//       if (clientState) {
//         unregisterClient(clientMatchId, clientState);
//       }
//     });

//     ws.on("error", (error) => {
//       console.error("WebSocket client error:", error.message);
//     });
//   });

  

    wss.on("connection", (ws, request) => { //added
    let clientMatchId = null;
    let clientState = null;

    handleConnection(ws, request, (matchId, client) => {
      clientMatchId = matchId;
      clientState = client;

      // The socket may have closed while replay was starting.
      if (ws.readyState !== 1) {
        unregisterClient(clientMatchId, clientState);
      }
    });

    ws.on("close", () => {
      if (clientState && clientMatchId) {
        unregisterClient(clientMatchId, clientState);
      }
    });

    ws.on("error", (error) => {
      console.error(
        "WebSocket client error:",
        error.message
      );
    });
  });



  console.log("WebSocket server attached at /ws");

  return wss;
}
