import { placeBetController, spinController, cashoutController } from "../../controllers/games/sweetBonanza.controllers.js";

const activePlayers = new Set();

const SweetBonanzaSocket = (io, socket) => {
  socket.on("placeBet", async ({ userId, betAmount }) => {
    try {
      const { updatedBalance, gameId } = await placeBetController(userId, betAmount);
      activePlayers.add(userId);
      io.emit("playerCountUpdate", { totalPlayers: activePlayers.size });
      socket.emit("betPlaced", { success: true, updatedBalance, gameId });

      socket.broadcast.emit("gameUpdate", { message: "A new game has started!" });
    } catch (error) {
      socket.emit("betError", { message: error.message });
      console.log(error.message);
    }
  });

  socket.on("spin", async ({ gameId, userId }) => {
    if (!gameId || !userId) {
      return socket.emit("gameError", { message: "Invalid data" });
    }

    try {
      const result = await spinController(gameId, userId);
      socket.emit("spinResult", {
        success: true,
        gameId: result.gameId,
        grid: result.grid,
        winAmount: result.winAmount,
        multiplier: result.multiplier,
        status: result.status,
      });

      socket.broadcast.emit("gameUpdate", { message: "A player spun!" });
    } catch (error) {
      socket.emit("gameError", { message: error.message || "An error occurred" });
    }
  });

  socket.on("cashout", async ({ userId, gameId }) => {
    try {
      const { payout, grid, profitMultiplier } = await cashoutController(userId, gameId);
      socket.emit("cashoutSuccess", { success: true, payout, grid, profitMultiplier });
      socket.broadcast.emit("gameUpdate", { message: "A player cashed out!" });
    } catch (error) {
      socket.emit("gameError", { message: error.message });
      console.log("cashout error", error);
    }
  });

  socket.on("disconnect", () => {
    console.log(`🔌 User Disconnected: ${socket.id}`);
    activePlayers.delete(socket.id);
    io.emit("playerCountUpdate", { totalPlayers: activePlayers.size });
  });
};

export default SweetBonanzaSocket;
