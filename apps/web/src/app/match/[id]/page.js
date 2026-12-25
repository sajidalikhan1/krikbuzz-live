"use client";

// import { useEffect, useMemo, useState } from "react";
import { Suspense, useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";

import { useMatchSocket } from "@/hooks/useMatchSocket";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000";

function formatOvers(legalBalls) {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;

  return `${overs}.${balls}`;
}

// export default function MatchPage() {
function MatchPageContent() {
  const params = useParams();
  const matchId = params.id;

  const [match, setMatch] = useState(null);
  const [initialBalls, setInitialBalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const {
    balls: liveBalls,
    status,
    lastSeq,
  } = useMatchSocket(
    matchId,
    match?.nextSeq ?? 0,
    Boolean(match)
  );

  useEffect(() => {
    let cancelled = false;

    async function loadMatch() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/matches`
        );

        if (!response.ok) {
          throw new Error("Unable to load matches");
        }

        const matches = await response.json();

        const selectedMatch = matches.find(
          (item) => item.matchId === matchId
        );

        if (!selectedMatch) {
          throw new Error("Match not found");
        }

        const firstFeedSeq = Math.max(
          0,
          selectedMatch.nextSeq - 12
        );

        const ballsResponse = await fetch(
          `${API_URL}/api/matches/${matchId}/balls?since=${firstFeedSeq}`
        );

        if (!ballsResponse.ok) {
          throw new Error("Unable to load ball feed");
        }

        const ballData = await ballsResponse.json();

        if (!cancelled) {
          setMatch(selectedMatch);
          setInitialBalls(ballData.balls);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMatch();

    return () => {
      cancelled = true;
    };
  }, [matchId]);

  const currentScore = useMemo(() => {
    if (!match) return null;

    let runs = match.score.runs;
    let wickets = match.score.wickets;
    let legalBalls = match.score.legalBalls;
    let currentCycle = match.cycle;

    for (const ball of liveBalls) {
      if (ball.cycle > currentCycle) {
        currentCycle = ball.cycle;
        runs = 0;
        wickets = 0;
        legalBalls = 0;
      }

      if (ball.cycle !== currentCycle) continue;

      runs += ball.totalRuns;
      wickets += ball.isWicket ? 1 : 0;
      legalBalls += ball.isLegal ? 1 : 0;
    }

    return {
      runs,
      wickets,
      legalBalls,
      cycle: currentCycle,
    };
  }, [match, liveBalls]);

  const allBalls = useMemo(() => {
    const combined = [
      ...initialBalls,
      ...liveBalls,
    ];

    const uniqueBalls = new Map();

    for (const ball of combined) {
      uniqueBalls.set(ball.seq, ball);
    }

    return [...uniqueBalls.values()]
      .sort((a, b) => b.seq - a.seq)
      .slice(0, 30);
  }, [initialBalls, liveBalls]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] text-white">
        Loading live match...
      </main>
    );
  }

  if (error || !match || !currentScore) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080d18] px-5 text-white">
        <div className="rounded-xl border border-red-400/20 bg-red-400/10 p-6">
          <h1 className="text-xl font-bold">
            Unable to load match
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {error || "Something went wrong."}
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <header className="border-b border-white/10 px-5 py-5 md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <a
            href="/"
            className="text-xl font-black"
          >
            KRiK<span className="text-emerald-400">BUZZ</span>
          </a>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                status === "live"
                  ? "bg-emerald-400"
                  : status === "replaying"
                    ? "bg-amber-400"
                    : "bg-red-400"
              }`}
            />

            <span className="text-slate-300">
              {status === "live"
                ? "LIVE"
                : status === "replaying"
                  ? "REPLAYING"
                  : status.toUpperCase()}
            </span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-5 py-8 md:px-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-emerald-400">
              DEMO MATCH CENTRE
            </p>

            <h1 className="mt-2 text-2xl font-black md:text-3xl">
              {match.teamA.name} vs {match.teamB.name}
            </h1>
          </div>

          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">
            {match.status.toUpperCase()}
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111827] p-6 md:p-10">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-slate-400">
                {match.teamA.shortName}
              </p>

              <p className="mt-2 text-4xl font-black md:text-5xl">
                {currentScore.runs}/{currentScore.wickets}
              </p>

              <p className="mt-2 text-sm text-slate-400">
                Overs: {formatOvers(currentScore.legalBalls)}
              </p>
            </div>

            <div className="flex flex-col items-end justify-center">
              <p className="text-sm text-slate-400">
                Batting innings
              </p>

              <p className="mt-2 text-2xl font-bold">
                {match.innings}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Last sequence: {lastSeq}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-white/10 pt-5">
            <p className="text-xs font-bold tracking-widest text-slate-400">
              REAL-TIME DELIVERY FEED
            </p>

            <div className="mt-4 space-y-3">
              {allBalls.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Waiting for deliveries...
                </p>
              ) : (
                allBalls.map((ball) => (
                  <div
                    key={ball.seq}
                    className="flex items-center gap-4 rounded-xl border border-white/5 bg-white/[0.03] p-4"
                  >
                    <div className="min-w-14">
                      <p className="text-xs text-slate-500">
                        {ball.over}.{ball.ballInOver}
                      </p>

                      <p className="mt-1 text-lg font-black text-emerald-400">
                        {ball.isWicket
                          ? "W"
                          : ball.totalRuns}
                      </p>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-200">
                        {ball.commentary}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Delivery #{ball.seq}
                        {!ball.isLegal && " · Extra delivery"}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function MatchPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          <p className="text-slate-300">Loading live match...</p>
        </main>
      }
    >
      <MatchPageContent />
    </Suspense>
  );
}
