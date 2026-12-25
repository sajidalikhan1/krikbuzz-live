
import WebSocket from "ws";

// const ws = new WebSocket(
//   "ws://localhost:5000/ws?matchId=demo&since=0"
// );
const ws = new WebSocket(
  "ws://localhost:5000/ws?matchId=demo&since=100"
);


ws.on("open", () => {
  console.log("Connected to Krikbuzz WebSocket");
});

ws.on("message", (data) => {
  const message = JSON.parse(data.toString());

  // if (message.type === "ball") {
  //   console.log(
  //     `BALL | seq=${message.seq} | ` +
  //     `score=${message.ball.totalRuns} | ` +
  //     `${message.ball.commentary}`
  //   );
  // }
  if (message.type === "ball") {
  const savedAt = new Date(
    message.ball.createdAt
  ).getTime();

  const latency = Date.now() - savedAt;

  console.log(
    `seq=${message.seq} | latency=${latency}ms`
  );
}

  if (message.type === "replay_complete") {
    console.log(
      "Replay finished. Now receiving live deliveries."
    );
  }

  if (message.type === "error") {
    console.error("Server error:", message.message);
  }
});

ws.on("close", () => {
  console.log("WebSocket disconnected");
});

ws.on("error", (error) => {
  console.error("WebSocket error:", error.message);
});
