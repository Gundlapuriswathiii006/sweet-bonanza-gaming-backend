// Service layer for Sweet Bonanza game.
// Orchestrates bet validation, wallet updates, and game session lifecycle.

const mongoose = require("mongoose");

class SweetBonanzaService {
  constructor(sweetBonanzaModel) {
    this.sweetBonanzaModel = sweetBonanzaModel;
  }

  /**
   * Single-spin Sweet Bonanza game flow.
   *
   * Steps (mirrors Mines-style architecture in a single call):
   *  - Validate bet input
   *  - Check suspicious activity
   *  - Get user balance
   *  - Deduct bet amount
   *  - Generate a 6x5 grid of random symbols
   *  - Compute win amount and multiplier (simple symbol-count logic)
   *  - If win > 0, update wallet with winnings
   *  - Persist full game session with final status
   *
   * Uses a mongoose transaction for wallet + session consistency.
   *
   * @param {string} userId
   * @param {number} betAmount
   * @returns {Promise<{
   *   sessionId: string,
   *   grid: string[][],
   *   betAmount: number,
   *   winAmount: number,
   *   multiplier: number,
   *   status: string
   * }>}
   */
  async spinGame(userId, betAmount) {
    // Basic bet validations (similar style to Mines checks)
    if (!userId) {
      throw new Error("User ID is required");
    }

    if (typeof betAmount !== "number" || Number.isNaN(betAmount) || betAmount <= 0) {
      throw new Error("Invalid bet amount");
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // 1. Suspicious activity check
      const suspicious = await this.sweetBonanzaModel.detectSuspiciousActivity(userId, { session });
      if (suspicious) {
        await this.sweetBonanzaModel.logCheatAttempt(
          userId,
          "N/A",
          "spin",
          "Suspicious behavior detected before spinning Sweet Bonanza",
          { session }
        );
        throw new Error("Suspicious activity detected. Spin denied.");
      }

      // 2. Fetch and validate balance
      const balance = await this.sweetBonanzaModel.getUserBalance(userId, { session });
      if (balance == null) {
        throw new Error("Wallet not found");
      }
      if (balance < betAmount) {
        throw new Error("Insufficient balance");
      }

      // 3. Deduct bet
      const balanceAfterBet = balance - betAmount;
      await this.sweetBonanzaModel.updateUserBalance(userId, balanceAfterBet, { session });

      // 4. Generate 6x5 grid of random symbols
      const symbols = ["A", "B", "C", "D", "E", "F"]; // Simple symbol set, extend later if needed.
      const rows = 5;
      const cols = 6;
      const grid = [];
      const symbolCounts = {};

      for (let r = 0; r < rows; r++) {
        const row = [];
        for (let c = 0; c < cols; c++) {
          const symbol = symbols[Math.floor(Math.random() * symbols.length)];
          row.push(symbol);
          symbolCounts[symbol] = (symbolCounts[symbol] || 0) + 1;
        }
        grid.push(row);
      }

      // 5. Simple win calculation based on best symbol count.
      //    This keeps things straightforward while still being "cluster-like":
      //    - Find the symbol with the highest frequency
      //    - Require at least 8 occurrences to pay
      //    - Multiplier grows modestly with extra matches
      let maxCount = 0;
      Object.values(symbolCounts).forEach((count) => {
        if (count > maxCount) maxCount = count;
      });

      let multiplier = 0;
      if (maxCount >= 8) {
        // Example: 8 -> 1.0x, 9 -> 1.5x, 10 -> 2.0x, etc.
        multiplier = 1 + (maxCount - 8) * 0.5;
      }

      const winAmount = multiplier > 0 ? betAmount * multiplier : 0;

      // 6. If win > 0, credit winnings to wallet (bet already deducted)
      let finalBalance = balanceAfterBet;
      if (winAmount > 0) {
        finalBalance += winAmount;
        await this.sweetBonanzaModel.updateUserBalance(userId, finalBalance, { session });
      }

      // 7. Persist completed session
      const status = "completed";
      const gameSession = await this.sweetBonanzaModel.createGameSession(
        {
          userId,
          gameType: "sweetbonanza",
          betAmount,
          winAmount,
          multiplier,
          grid,
          status,
        },
        { session }
      );

      const sessionId = gameSession && (gameSession._id || gameSession.id || gameSession.sessionId);
      if (!sessionId) {
        throw new Error("Failed to create game session");
      }

      await session.commitTransaction();
      session.endSession();

      return {
        sessionId: String(sessionId),
        grid,
        betAmount,
        winAmount,
        multiplier,
        status,
      };
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
      session.endSession();

      // Match Mines-style error wrapping.
      throw new Error("Error processing Sweet Bonanza spin: " + error.message);
    }
  }
}

module.exports = SweetBonanzaService;
