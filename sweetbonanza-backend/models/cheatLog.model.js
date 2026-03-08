import mongoose from "mongoose";

const cheatLogSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    gameId: {
      type: String,
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      enum: ["click", "bet", "cashout", "spin", "other"],
    },
    reason: {
      type: String,
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

const CheatLog = mongoose.model("CheatLog", cheatLogSchema);

export default CheatLog;
