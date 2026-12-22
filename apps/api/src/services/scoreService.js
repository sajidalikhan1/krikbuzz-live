
export function calculateDelivery(delivery) {
//   const {
//     batterRuns = 0,
//     extrasRuns = 0,
//     extrasType = null,
//     isWicket = false,
//   } = delivery;
    const {
        batterRuns = 0,
        extrasRuns = 0,
        extrasType = null,
        isWicket = false,
        wicketType = null,
    } = delivery;

  const validExtras = ["wide", "no-ball", "bye", "leg-bye"];

  if (!Number.isInteger(batterRuns) || batterRuns < 0) {
    throw new Error("Invalid batter runs");
  }

  if (!Number.isInteger(extrasRuns) || extrasRuns < 0) {
    throw new Error("Invalid extras runs");
  }

  if (extrasType && !validExtras.includes(extrasType)) {
    throw new Error("Invalid extras type");
  }

  if (isWicket && extrasType === "wide") {
    throw new Error("This simulator does not support a wicket on a wide");
  }

  if (isWicket && extrasType === "no-ball") {
    throw new Error("This simulator does not support a wicket on a no-ball");
  }

  const isLegal = !["wide", "no-ball"].includes(extrasType);

  const totalRuns = batterRuns + extrasRuns;

  return {
    batterRuns,
    extrasRuns,
    extrasType,
    totalRuns,
    isWicket,
    isLegal,

    
    wicketType: isWicket ? wicketType : null,
  };
  
}

export function calculateOvers(legalBalls) {
  const completedOvers = Math.floor(legalBalls / 6);
  const remainingBalls = legalBalls % 6;

  return `${completedOvers}.${remainingBalls}`;
}

export function calculateScore(score) {
  return {
    runs: score.runs,
    wickets: score.wickets,
    legalBalls: score.legalBalls,
    overs: calculateOvers(score.legalBalls),
  };
}
