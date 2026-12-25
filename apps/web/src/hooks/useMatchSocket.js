
"use client";

import { useEffect, useRef, useState } from "react";

export function useMatchSocket(
  matchId,
  initialSince = 0,
  enabled = true
) {
  const [balls, setBalls] = useState([]);
  const [status, setStatus] = useState("disconnected");

  const lastSeqRef = useRef(initialSince);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!enabled || !matchId) {
      return;
    }

    let reconnectTimer = null;
    let shouldReconnect = true;

    lastSeqRef.current = initialSince;
    setBalls([]);
    setStatus("connecting");

    const connect = () => {
      if (!shouldReconnect) return;

      const baseUrl =
        process.env.NEXT_PUBLIC_WS_URL ||
        "ws://localhost:5000/ws";

      const url = new URL(baseUrl);

      url.searchParams.set("matchId", matchId);
      url.searchParams.set(
        "since",
        String(lastSeqRef.current)
      );

      const socket = new WebSocket(url.toString());

      socketRef.current = socket;

      socket.onopen = () => {
        setStatus("replaying");
        console.log("Krikbuzz WebSocket connected");
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === "ball") {
            const seq = Number(message.seq);

            if (
              !Number.isSafeInteger(seq) ||
              seq <= lastSeqRef.current
            ) {
              return;
            }

            // Update cursor before updating React state.
            lastSeqRef.current = seq;

            setBalls((previous) => [
              ...previous,
              message.ball,
            ]);
          }

          if (message.type === "replay_complete") {
            setStatus("live");
          }

          if (message.type === "error") {
            console.error(
              "WebSocket server:",
              message.message
            );

            setStatus("error");
          }
        } catch (error) {
          console.error(
            "Invalid WebSocket message:",
            error
          );
        }
      };

      socket.onerror = () => {
        setStatus("error");
      };

      socket.onclose = () => {
        if (!shouldReconnect) return;

        setStatus("reconnecting");

        reconnectTimer = setTimeout(() => {
          connect();
        }, 1500);
      };
    };

    connect();

    return () => {
      shouldReconnect = false;

      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }

      if (socketRef.current) {
        socketRef.current.close();
        socketRef.current = null;
      }
    };
  }, [matchId, initialSince, enabled]);

  return {
    balls,
    status,
    lastSeq: lastSeqRef.current,
  };
}
