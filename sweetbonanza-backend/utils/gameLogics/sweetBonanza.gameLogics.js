import { SYMBOLS, GRID_ROWS, GRID_COLS, MULTIPLIER_BY_COUNT } from "../../game_constants/sweetBonanza.constants.js";

export const generateGrid = () => {
  const grid = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    const row = [];
    for (let c = 0; c < GRID_COLS; c++) {
      const symbol = SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
      row.push(symbol);
    }
    grid.push(row);
  }
  return grid;
};

const countSymbols = (grid) => {
  const counts = {};
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const s = grid[r][c];
      counts[s] = (counts[s] || 0) + 1;
    }
  }
  return counts;
};

export const calculateWin = (grid, betAmount) => {
  const counts = countSymbols(grid);
  let maxCount = 0;
  Object.values(counts).forEach((n) => {
    if (n > maxCount) maxCount = n;
  });

  const multiplier = MULTIPLIER_BY_COUNT[maxCount] || 0;
  const winAmount = multiplier > 0 ? Number((betAmount * multiplier).toFixed(2)) : 0;

  return { winAmount, multiplier, maxCount };
};
