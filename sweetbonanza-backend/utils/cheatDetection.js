import { logCheatAttempt } from "../services/cheatLog.service.js";
import GameSession from "../models/gameSession.model.js";

export const detectSuspiciousActivity = async (userId) => {
  try {
    const recentGames = await GameSession.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    let bombHits = 0;
    let safeClicks = 0;

    recentGames.forEach((game) => {
      if (game.status === "lost") bombHits++;
      if (game.status === "active") safeClicks++;
    });

    if (safeClicks > 3) {
      await logCheatAttempt(userId, recentGames[0]?._id?.toString() || "N/A", "click", "suspicious behavior detected: many safe clicks");
      return true;
    }

    return false;
  } catch (error) {
    console.error("Error detecting suspicious activity: ", error);
    throw new Error("Error detecting suspicious activity");
  }
};
