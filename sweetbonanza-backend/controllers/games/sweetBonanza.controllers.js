import GameSession from "../../models/gameSession.model.js";
import { logCheatAttempt } from "../../services/cheatLog.service.js";
import {
  getUserBalance,
  updateUserBalance,
  startGameSession,
  updateGameStatus,
} from "../../services/database.services.js";
import { detectSuspiciousActivity } from "../../utils/cheatDetection.js";
import { generateGrid, calculateWin } from "../../utils/gameLogics/sweetBonanza.gameLogics.js";
import mongoose from "mongoose";

// place bet and start a game session
export const placeBetController = async (userId, betAmount) => {
  console.log(userId, betAmount);

  if (!userId || !betAmount || betAmount <= 0) {
    throw new Error("Invalid bet data");
  }

  const suspicious = await detectSuspiciousActivity(userId);
  if (suspicious) {
    await logCheatAttempt(userId, "N/A", "bet", "Suspicious behavior detected before placing a bet");
    throw new Error("Suspicious activity detected. Bet denied.");
  }

  let balance = await getUserBalance(userId);
  if (typeof balance !== "number") {
    throw new Error("Wallet not found");
  }
  if (balance < betAmount) {
    throw new Error("Insufficient balance");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const game = await startGameSession(
      userId,
      "sweetbonanza",
      betAmount,
      {
        grid: [],
        winAmount: 0,
        multiplier: 0,
      },
      session
    );

    await session.commitTransaction();
    session.endSession();

    const updatedBalance = balance - betAmount;
    return { gameId: game._id, updatedBalance };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();

    throw new Error("Error placing bet: " + error.message);
  }
};

// spin: generate grid, calculate win, save to session (do not pay yet)
export const spinController = async (gameId, userId) => {
  if (!gameId || !userId) {
    throw new Error("Invalid data");
  }

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    let game = await GameSession.findById(gameId).session(session);

    if (!game) {
      throw new Error("No active game found");
    }

    if (game.status !== "active") {
      throw new Error("Game is already over.");
    }

    if (game.gameType !== "sweetbonanza") {
      throw new Error("Invalid game session");
    }

    const grid = generateGrid();
    const { winAmount, multiplier } = calculateWin(grid, game.betAmount);

    game.gameData = game.gameData || {};
    game.gameData.grid = grid;
    game.gameData.winAmount = winAmount;
    game.gameData.multiplier = multiplier;
    game.currentWinning = winAmount;
    game.profitMultiplier = multiplier;

    await game.save({ session });

    await session.commitTransaction();
    session.endSession();

    return {
      gameId,
      grid,
      winAmount,
      multiplier,
      status: "spun",
    };
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    session.endSession();
    throw new Error("Error processing spin: " + error.message);
  }
};

// cashout: credit winnings to wallet, mark session cashed_out
export const cashoutController = async (userId, gameId) => {
  const game = await GameSession.findById(gameId);
  if (!game) {
    throw new Error("No active game found");
  }

  const suspicious = await detectSuspiciousActivity(userId);
  if (suspicious) {
    await logCheatAttempt(userId, gameId, "cashout", "suspicious behavior detected during cashout");
    throw new Error("Suspicious activity detected. Cashout denied.");
  }

  if (game.status !== "active") {
    throw new Error("Game is already over.");
  }

  const grid = game.gameData?.grid || [];
  const profitMultiplier = game.profitMultiplier || game.gameData?.multiplier || 0;
  const currentWinning = game.currentWinning || game.gameData?.winAmount || 0;
  const payout = parseFloat(Number(currentWinning).toFixed(2));
  console.log("payout", payout);

  const UserBalance = await getUserBalance(userId);
  console.log("user balance", UserBalance);
  if (typeof UserBalance !== "number") {
    throw new Error("Wallet not found");
  }

  const newBalance = parseFloat(UserBalance) + parseFloat(payout);
  console.log("new balance", newBalance);

  await updateUserBalance(userId, newBalance);
  await updateGameStatus(gameId, "cashed_out", payout);

  return { payout, grid, profitMultiplier };
};
