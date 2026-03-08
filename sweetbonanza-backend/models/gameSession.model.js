import mongoose, { Schema } from "mongoose";

const GameSessionSchema = new Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    gameType: { type: String, required: true },
    betAmount: { type: Number, required: true },
    currentWinning: { type: Number, required: false, default: 0 },
    status: { type: String, enum: ["active", "lost", "cashed_out", "cancelled"], default: "active", required: true },
    gameData: { type: Schema.Types.Mixed, required: true },
    currency: { type: String, required: true, default: "INR" },
    profitMultiplier: { type: Number, required: false, default: 0 },
    payout: { type: Number, required: false, default: 0 },
  },
  { timestamps: true }
);

const GameSession = mongoose.model("GameSession", GameSessionSchema);
export default GameSession;
