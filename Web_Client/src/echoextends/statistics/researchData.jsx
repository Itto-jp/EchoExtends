export function createEmptyBoardStat() {
  return Array.from(
    { length: 7 },
    () => Array(7).fill(0)
  );
}

export function createResearchData() {
  return {

    totalGames: 0,

    firstWins: 0,
    secondWins: 0,

    firstGroup: {
      center: 0,
      ring1: 0,
      ring2: 0,
      edge: 0,
      corner: 0,
    },

    secondGroup: {
      center: 0,
      ring1: 0,
      ring2: 0,
      edge: 0,
      corner: 0,
    },

    firstWinBoard:
      createEmptyBoardStat(),

    firstLoseBoard:
      createEmptyBoardStat(),

    secondWinBoard:
      createEmptyBoardStat(),

    secondLoseBoard:
      createEmptyBoardStat(),

  };
}