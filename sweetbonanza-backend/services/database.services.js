import GameSession from "../models/gameSession.model.js";
import Wallet from "../models/wallet.model.js";
import mongoose from "mongoose";

export const getUserBalance = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { success: false, message: "Invalid User ID" };
  }

  const wallet = await Wallet.findOne({ user: userId }).select("balance");

  if (!wallet) {
    return { success: false, message: "Wallet not found" };
  }

  return wallet ? wallet.balance : 0;
};

export const updateUserBalance = async (userId, newBalance) => {
  const updatedWallet = await Wallet.findOneAndUpdate(
    { user: userId },
    { $set: { balance: newBalance } },
    { new: true, runValidators: true }
  );

  if (!updatedWallet) {
    throw new Error("Wallet not found for the given user.");
  }

  return updatedWallet.balance;
};

export const startGameSession = async (userId, gameType, betAmount, gameData, session) => {
  const balance = await getUserBalance(userId);
  if (balance < betAmount) throw new Error("Insufficient balance");

  await updateUserBalance(userId, balance - betAmount);

  const gameSession = await GameSession.create([{ userId, gameType, betAmount, gameData }], { session });

  return gameSession[0];
};

export const updateGameStatus = async (gameId, status, winnings) => {
  const game = await GameSession.findById(gameId);
  if (!game) throw new Error("Game session not found");

  game.status = status;

  await game.save();
  return game;
};

export const getAllGameSessions = async () => {
  return await GameSession.find().populate("userId");
};
