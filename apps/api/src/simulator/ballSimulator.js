
import { recordDelivery } from "./matchEngine.js";

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

export function generateDelivery() {
  const outcome = Math.random() * 100;

  if (outcome < 30) {
    return {
      batterRuns: 0,
      extrasRuns: 0,
      extrasType: null,
      isWicket: false,
      commentary: "Dot ball! The batter cannot score.",
    };
  }

  if (outcome < 55) {
    return {
      batterRuns: 1,
      extrasRuns: 0,
      extrasType: null,
      isWicket: false,
      commentary: "Quick single taken.",
    };
  }

  if (outcome < 65) {
    return {
      batterRuns: 2,
      extrasRuns: 0,
      extrasType: null,
      isWicket: false,
      commentary: "Good running between the wickets. Two runs.",
    };
  }

  if (outcome < 67) {
    return {
      batterRuns: 3,
      extrasRuns: 0,
      extrasType: null,
      isWicket: false,
      commentary: "Excellent running. Three runs!",
    };
  }

  if (outcome < 82) {
    return {
      batterRuns: 4,
      extrasRuns: 0,
      extrasType: null,
      isWicket: false,
      commentary: "FOUR! Beautiful boundary.",
    };
  }

  if (outcome < 89) {
    return {
      batterRuns: 6,
      extrasRuns: 0,
      extrasType: null,
      isWicket: false,
      commentary: "SIX! That is a massive hit.",
    };
  }

  if (outcome < 95) {
    return {
      batterRuns: 0,
      extrasRuns: 0,
      extrasType: null,
      isWicket: true,
      wicketType: randomItem([
        "bowled",
        "caught",
        "lbw",
        "run out",
      ]),
      commentary: "OUT! The batter has lost their wicket.",
    };
  }

  if (outcome < 98) {
    return {
      batterRuns: 0,
      extrasRuns: 1,
      extrasType: "wide",
      isWicket: false,
      commentary: "Wide ball. One extra run.",
    };
  }

  return {
    batterRuns: randomItem([0, 1, 2, 4]),
    extrasRuns: 1,
    extrasType: "no-ball",
    isWicket: false,
    commentary: "No-ball! An extra run is added.",
  };
}

let simulatorRunning = false;
let simulatorTimer = null;

export function startDemoSimulator() {
  if (simulatorRunning) {
    console.log("Demo simulator is already running.");
    return;
  }

  simulatorRunning = true;

  console.log("Demo match simulator started.");

  const runNextDelivery = async () => {
    if (!simulatorRunning) return;

    try {
      const delivery = generateDelivery();

      const ball = await recordDelivery("demo", delivery);

      console.log(
        `Demo ball saved | seq=${ball.seq} | ${ball.over}.${ball.ballInOver} | runs=${ball.totalRuns}`
      );
    } catch (error) {
      console.error("Simulator delivery failed:", error.message);
    }

    if (simulatorRunning) {
      simulatorTimer = setTimeout(runNextDelivery, 2500);
    }
  };

  runNextDelivery();
}

export function stopDemoSimulator() {
  simulatorRunning = false;

  if (simulatorTimer) {
    clearTimeout(simulatorTimer);
    simulatorTimer = null;
  }

  console.log("Demo match simulator stopped.");
}
