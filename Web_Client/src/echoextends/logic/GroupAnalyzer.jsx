export function createEmptyBoardStat() {

  return Array.from(
    { length: 7 },
    () => Array(7).fill(0)
  );

}

export function getCellGroup(r, c) {

  if (
    (r === 0 && c === 0) ||
    (r === 0 && c === 6) ||
    (r === 6 && c === 0) ||
    (r === 6 && c === 6)
  ) {
    return "corner";
  }

  if (
    r === 0 ||
    r === 6 ||
    c === 0 ||
    c === 6
  ) {
    return "edge";
  }

  const d = Math.max(
    Math.abs(r - 3),
    Math.abs(c - 3)
  );

  if (d === 0) return "center";
  if (d === 1) return "ring1";

  return "ring2";
}

export function analyzeBoard(board) {

  const result = {
    player1: {
      center: 0,
      ring1: 0,
      ring2: 0,
      edge: 0,
      corner: 0,
    },

    player2: {
      center: 0,
      ring1: 0,
      ring2: 0,
      edge: 0,
      corner: 0,
    },
  };

  for (let r = 0; r < board.length; r++) {
    for (let c = 0; c < board[r].length; c++) {

      const cell = board[r][c];

      if (cell !== 1 && cell !== 2) continue;

      const group = getCellGroup(r, c);

      if (cell === 1) {
        result.player1[group]++;
      } else {
        result.player2[group]++;
      }

    }
  }

  return result;
}