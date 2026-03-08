import mongoose from "mongoose";

const sweetBonanzaSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  betAmount: { type: Number, required: true },
  grid: { type: [[String]], default: [] },
  winAmount: { type: Number, default: 0 },
  multiplier: { type: Number, default: 0 },
  status: { type: String, enum: ["active", "completed", "cashed_out"], default: "active" },
  createdAt: { type: Date, default: Date.now },
});

export const SweetBonanza = mongoose.model("SweetBonanza", sweetBonanzaSchema);
