
import WebSocket from "ws";

// matchId -> Set of connected client states
const clientsByMatch = new Map();

// matchId -> last sequence number published
const lastPublishedSeq = new Map();

// matchId -> pending deliveries waiting for earlier sequences
const pendingBalls = new Map();

function getMatchClients(matchId) {
  if (!clientsByMatch.has(matchId)) {
    clientsByMatch.set(matchId, new Set());
  }

  return clientsByMatch.get(matchId);
}

export function initializePublishedSequence(matchId, seq) {
  lastPublishedSeq.set(matchId, seq);
}

export function registerClient(matchId, ws) {
  const client = {
    ws,
    mode: "replaying",
    buffer: new Map(),
  };

  getMatchClients(matchId).add(client);

  return client;
}

export function unregisterClient(matchId, client) {
  const clients = clientsByMatch.get(matchId);

  if (!clients) return;

  clients.delete(client);

  if (clients.size === 0) {
    clientsByMatch.delete(matchId);
  }
}

export function sendBall(ws, ball) {
  if (ws.readyState !== WebSocket.OPEN) {
    return;
  }

  ws.send(
    JSON.stringify({
      type: "ball",
      seq: ball.seq,
      ball,
    })
  );
}

export function sendEvent(ws, event) {
  if (ws.readyState !== WebSocket.OPEN) {
    return;
  }

  ws.send(JSON.stringify(event));
}

export function getBufferedBalls(client) {
  return [...client.buffer.values()].sort(
    (a, b) => a.seq - b.seq
  );
}

export function finishReplay(client) {
  client.buffer.clear();
  client.mode = "live";
}

function distributeBall(matchId, ball) {
  const clients = clientsByMatch.get(matchId);

  if (!clients) return;

  for (const client of clients) {
    if (client.ws.readyState !== WebSocket.OPEN) {
      continue;
    }

    if (client.mode === "replaying") {
      // Map prevents the same sequence being buffered twice.
      client.buffer.set(ball.seq, ball);
    } else {
      sendBall(client.ws, ball);
    }
  }
}

export function publishBall(ball) {
  const matchId = ball.matchId;
  const seq = ball.seq;

  const lastSeq = lastPublishedSeq.get(matchId) ?? 0;

  if (seq <= lastSeq) {
    return;
  }

  if (!pendingBalls.has(matchId)) {
    pendingBalls.set(matchId, new Map());
  }

  const pending = pendingBalls.get(matchId);

  pending.set(seq, ball);

  let nextSeq = lastSeq + 1;

  // Publish only contiguous sequences, in order.
  while (pending.has(nextSeq)) {
    const nextBall = pending.get(nextSeq);

    pending.delete(nextSeq);

    distributeBall(matchId, nextBall);

    lastPublishedSeq.set(matchId, nextSeq);

    nextSeq += 1;
  }
}
