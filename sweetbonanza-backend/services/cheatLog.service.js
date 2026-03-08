import CheatLog from "../models/cheatLog.model.js";

export const logCheatAttempt = async (userId, gameId, action, reason) => {
  try {
    const log = new CheatLog({ userId, gameId, action, reason });
    await log.save();
  } catch (error) {
    console.error("Error logging cheat attempt: ", error);
    throw new Error("Failed to log cheat attempt");
  }
};
