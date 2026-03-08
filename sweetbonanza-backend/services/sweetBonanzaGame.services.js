import { generateGrid, calculateWin } from "../utils/gameLogics/sweetBonanza.gameLogics.js";

export const createGame = async (userId, betAmount) => {
  const grid = generateGrid();
  const { winAmount, multiplier } = calculateWin(grid, betAmount);
  return { grid, winAmount, multiplier };
};

export const resolveSpin = (grid, betAmount) => {
  return calculateWin(grid, betAmount);
};
